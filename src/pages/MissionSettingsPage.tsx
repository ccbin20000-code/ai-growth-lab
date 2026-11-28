import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  CheckCircle2,
  Copy,
  Edit3,
  History,
  Loader2,
  Moon,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_META } from '../data/catalogs';
import { getBasicWeeklyMissionTemplate } from '../data/basicLearningBank';
import { DAY_LABELS, DAY_ORDER, DAY_SHORT_LABELS, DAY_THEMES } from '../lib/dateKst';
import { callGeminiApi, getAiErrorLabel, type AiErrorCode } from '../lib/geminiClient';
import type { DayOfWeek, MissionCategory, WeeklyMissionTemplate } from '../types/growth';

interface AiRecommendedMission {
  dayOfWeek: DayOfWeek;
  title: string;
  category: MissionCategory;
  targetMinutes: number;
  targetAmount: string;
  points: number;
  required: boolean;
  method: string;
  reason: string;
}

const DEFAULT_FORM: Omit<WeeklyMissionTemplate, 'id' | 'childId'> = {
  title: '',
  category: 'korean',
  customCategoryName: '',
  description: '',
  targetMinutes: 15,
  targetAmount: '1세트',
  dayOfWeek: 'mon',
  points: 20,
  startDate: '',
  endDate: '',
  repeating: true,
  icon: '📖',
  allowPhoto: true,
  useTimer: true,
  requireTimer: false,
  requireParentApproval: false,
  required: true,
  active: true,
  order: 1,
};

export const MissionSettingsPage: React.FC = () => {
  const {
    state,
    activeChild,
    todayKst,
    aiHealth,
    addMissionTemplate,
    addMultipleMissionTemplates,
    updateMissionTemplate,
    deleteMissionTemplate,
    reorderMissionTemplate,
    copyMissionToDays,
    addSpecialDateMission,
    toggleRestDayOfWeek,
    saveLastWeekSnapshot,
    loadLastWeekSnapshot,
  } = useApp();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('mon');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<WeeklyMissionTemplate, 'id' | 'childId'>>(DEFAULT_FORM);
  const [applyDays, setApplyDays] = useState<DayOfWeek[]>(['mon']);

  // Copy modal state
  const [copySource, setCopySource] = useState<WeeklyMissionTemplate | null>(null);
  const [copyTargets, setCopyTargets] = useState<DayOfWeek[]>([]);

  // Special date mission modal
  const [specialOpen, setSpecialOpen] = useState(false);
  const [specialDate, setSpecialDate] = useState(todayKst);
  const [specialTitle, setSpecialTitle] = useState('');
  const [specialCategory, setSpecialCategory] = useState<MissionCategory>('dream');
  const [specialMinutes, setSpecialMinutes] = useState(20);
  const [specialPoints, setSpecialPoints] = useState(30);

  // AI Weekly Mission Recommendation Modal
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<{ code?: string; message: string } | null>(null);
  const [aiSummary, setAiSummary] = useState('');
  const [aiDrafts, setAiDrafts] = useState<AiRecommendedMission[]>([]);
  const [aiDraftSource, setAiDraftSource] = useState<'ai' | 'basic'>('ai');
  const [aiParentApproved, setAiParentApproved] = useState(false);

  const [notice, setNotice] = useState<string | null>(null);

  const childId = activeChild.id;
  const planSettings = state.weekly_plan_settings[childId] ?? { childId, restDays: [] };
  const isSelectedDayRest = planSettings.restDays.includes(selectedDay);

  const dayMissions = useMemo(() => {
    return state.weekly_mission_templates
      .filter((t) => t.childId === childId && t.dayOfWeek === selectedDay)
      .sort((a, b) => a.order - b.order);
  }, [state.weekly_mission_templates, childId, selectedDay]);

  const activeDayMissions = dayMissions.filter((m) => m.active);
  const totalMinutes = activeDayMissions.reduce((s, m) => s + m.targetMinutes, 0);
  const totalPoints = activeDayMissions.reduce((s, m) => s + m.points, 0);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((prev) => (prev === msg ? null : prev)), 3200);
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...DEFAULT_FORM,
      dayOfWeek: selectedDay,
      order: dayMissions.length + 1,
    });
    setApplyDays([selectedDay]);
    setEditorOpen(true);
  };

  const openEditModal = (m: WeeklyMissionTemplate) => {
    setEditingId(m.id);
    const { id: _id, childId: _cid, ...rest } = m;
    setForm(rest);
    setApplyDays([m.dayOfWeek]);
    setEditorOpen(true);
  };

  const handleSaveMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editingId) {
      updateMissionTemplate(editingId, { ...form, title: form.title.trim() });
      flashNotice(`'${form.title.trim()}' 미션이 수정되었습니다. (${DAY_LABELS[form.dayOfWeek]}에만 반영됨)`);
    } else {
      const targetDays = applyDays.length > 0 ? applyDays : [selectedDay];
      const batch = targetDays.map((day) => {
        const count = state.weekly_mission_templates.filter(
          (t) => t.childId === childId && t.dayOfWeek === day
        ).length;
        return {
          ...form,
          title: form.title.trim(),
          dayOfWeek: day,
          order: count + 1,
        };
      });
      if (batch.length === 1) {
        addMissionTemplate(batch[0]);
      } else {
        addMultipleMissionTemplates(batch);
      }
      flashNotice(`'${form.title.trim()}' 미션이 ${targetDays.map((d) => DAY_SHORT_LABELS[d]).join(', ')}요일에 등록되었습니다.`);
    }
    setEditorOpen(false);
  };

  const handleCopySubmit = () => {
    if (!copySource || copyTargets.length === 0) return;
    copyMissionToDays(copySource.id, copyTargets);
    flashNotice(`'${copySource.title}' 미션을 ${copyTargets.map((d) => DAY_SHORT_LABELS[d]).join(', ')}요일로 복사했습니다.`);
    setCopySource(null);
    setCopyTargets([]);
  };

  const handleAddSpecial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!specialTitle.trim()) return;
    addSpecialDateMission(specialDate, {
      title: specialTitle.trim(),
      category: specialCategory,
      description: `${specialDate} 특별 미션`,
      targetMinutes: specialMinutes,
      targetAmount: '1회',
      dayOfWeek: selectedDay,
      points: specialPoints,
      repeating: false,
      icon: '🌟',
      allowPhoto: true,
      useTimer: true,
      requireTimer: false,
      requireParentApproval: false,
      required: false,
      active: true,
      order: 99,
    });
    setSpecialOpen(false);
    setSpecialTitle('');
    flashNotice(`${specialDate} 특별 미션이 등록되었습니다.`);
  };

  const handleLoadBasicTemplate = () => {
    setAiModalOpen(true);
    setAiLoading(false);
    setAiError(null);
    setAiParentApproved(false);
    setAiDraftSource('basic');
    setAiSummary(
      `기본 추천 주간 미션입니다 (프로그램 제공 · AI 생성 아님). '${activeChild.dream}' 꿈과 교과·습관 균형을 고려해 월~일 초안을 준비했으며, 자유롭게 수정 후 부모님 승인 시 추가됩니다.`
    );
    setAiDrafts(getBasicWeeklyMissionTemplate(activeChild.dream));
  };

  const handleRequestAiRecommendations = async () => {
    setAiModalOpen(true);
    setAiLoading(true);
    setAiError(null);
    setAiParentApproved(false);

    const recentLogs = state.activity_logs.filter((l) => l.childId === childId).slice(0, 20);
    const res = await callGeminiApi<{ summary: string; missions: AiRecommendedMission[] }>('weekly_missions', {
      profile: {
        nickname: activeChild.nickname,
        grade: activeChild.grade,
        dream: activeChild.dream,
        interests: activeChild.interests,
        dailyAvailableMinutes: activeChild.dailyAvailableMinutes,
        subjects: activeChild.selectedSubjects,
        arts: activeChild.selectedArts,
        habits: activeChild.selectedHabits,
      },
      goals: state.growth_goals.filter((g) => g.childId === childId && g.active).map((g) => g.title),
      restDays: planSettings.restDays,
      recentActivityCount: recentLogs.length,
      recentLogs: recentLogs.map((l) => ({ date: l.date, category: l.category, title: l.title, minutes: l.minutes })),
    });

    if (res.ok && res.data) {
      setAiDraftSource('ai');
      setAiSummary(res.data.summary || '아이의 학년과 꿈에 맞춘 AI 주간 미션 추천입니다.');
      setAiDrafts(Array.isArray(res.data.missions) ? res.data.missions : []);
    } else {
      setAiError({
        code: res.code,
        message: res.error || 'AI 주간 미션 추천을 불러오지 못했습니다.',
      });
      setAiDrafts([]);
    }
    setAiLoading(false);
  };

  const handleApplyAiRecommendations = () => {
    if (!aiParentApproved || aiDrafts.length === 0) return;
    // Append WITHOUT deleting or overwriting existing missions!
    const toAdd = aiDrafts.map((m, idx) => ({
      title: m.title,
      category: m.category || 'other',
      description: `${m.method}${m.reason ? ` (${aiDraftSource === 'ai' ? 'AI 추천 이유' : '기본 추천 이유'}: ${m.reason})` : ''}`,
      targetMinutes: Number(m.targetMinutes) || 15,
      targetAmount: m.targetAmount || '1회',
      dayOfWeek: DAY_ORDER.includes(m.dayOfWeek) ? m.dayOfWeek : 'mon',
      points: Number(m.points) || 20,
      repeating: true,
      icon: m.category === 'arts' ? '🎭' : m.category === 'math' ? '🧮' : m.category === 'english' ? '🔤' : '✨',
      allowPhoto: true,
      useTimer: true,
      requireTimer: false,
      requireParentApproval: false,
      required: m.required ?? true,
      active: true,
      order: 50 + idx,
    }));
    addMultipleMissionTemplates(toAdd);
    setAiModalOpen(false);
    flashNotice(
      `부모님 승인 완료! 기존 미션을 유지한 채 ${aiDraftSource === 'ai' ? 'AI 추천' : '기본 추천'} 미션 ${toAdd.length}개가 추가되었습니다.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#8B5CF6]">요일별 독립 설계 · 사진 첨부 비강제</p>
          <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">미션 설정 연구소</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            월요일부터 일요일까지 서로 다른 미션을 독립적으로 설정합니다. 특정 요일을 수정해도 다른 요일에는 영향을 주지 않습니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadBasicTemplate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[42px] whitespace-nowrap"
          >
            기본 주간 미션 추천
          </button>
          <button
            type="button"
            onClick={handleRequestAiRecommendations}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold hover:bg-violet-600 min-h-[42px] whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            AI 주간 미션 추천
          </button>
          <button
            type="button"
            onClick={() => setSpecialOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[42px] whitespace-nowrap"
          >
            <CalendarPlus className="w-4 h-4 text-[#8B5CF6]" />
            특정 날짜 특별 미션
          </button>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* 7 Independent Day Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-7 gap-1.5">
        {DAY_ORDER.map((day) => {
          const count = state.weekly_mission_templates.filter(
            (t) => t.childId === childId && t.dayOfWeek === day && t.active
          ).length;
          const isRest = planSettings.restDays.includes(day);
          const active = selectedDay === day;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl text-xs font-semibold transition-colors min-h-[58px] ${
                active ? 'bg-[#8B5CF6] text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="hidden sm:inline">{DAY_LABELS[day]}</span>
              <span className="sm:hidden">{DAY_SHORT_LABELS[day]}</span>
              <span className={`text-[11px] font-num mt-0.5 ${active ? 'text-violet-100' : 'text-slate-400'}`}>
                {isRest ? '휴식일' : `${count}개`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day Toolbar & Stats */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#1E293B]">{DAY_LABELS[selectedDay]} 미션 설정</h2>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-medium text-[#8B5CF6]">{DAY_THEMES[selectedDay]}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1 font-num">
              활성 미션 {activeDayMissions.length}개 · 전체 목표시간 {totalMinutes}분 · 획득 가능 {totalPoints} GP
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                toggleRestDayOfWeek(selectedDay);
                flashNotice(
                  isSelectedDayRest
                    ? `${DAY_LABELS[selectedDay]} 휴식일 설정을 해제했습니다.`
                    : `${DAY_LABELS[selectedDay]}을 완전한 휴식일로 설정했습니다.`
                );
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border min-h-[40px] ${
                isSelectedDayRest
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              {isSelectedDayRest ? '휴식일 해제' : '휴식일로 설정'}
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E293B] text-white text-xs font-semibold hover:bg-slate-800 min-h-[40px]"
            >
              <Plus className="w-4 h-4" />
              {DAY_LABELS[selectedDay]} 미션 추가
            </button>
          </div>
        </div>

        {/* Mission List for Selected Day */}
        {isSelectedDayRest ? (
          <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-6 text-center space-y-2">
            <p className="text-base font-bold text-emerald-900">{DAY_LABELS[selectedDay]}은 현재 휴식일로 설정되어 있습니다.</p>
            <p className="text-xs text-emerald-700">휴식일에는 자동 완료 보너스가 지급되지 않으며 미완료 실패로 기록되지 않습니다.</p>
          </div>
        ) : dayMissions.length === 0 ? (
          <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-600">{DAY_LABELS[selectedDay]}에 등록된 미션이 없습니다.</p>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" /> 첫 미션 등록하기
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {dayMissions.map((m, idx) => {
              const meta = CATEGORY_META[m.category] ?? CATEGORY_META.other;
              return (
                <div
                  key={m.id}
                  className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                    m.active ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                      style={{ backgroundColor: meta.bgSoft }}
                    >
                      {m.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span className={`font-semibold ${meta.textClass}`}>{m.customCategoryName || meta.label}</span>
                        <span>·</span>
                        <span>{m.required ? '필수' : '선택'}</span>
                        <span>·</span>
                        <span className="font-num">{m.targetMinutes}분</span>
                        <span>·</span>
                        <span>{m.targetAmount}</span>
                        <span>·</span>
                        <span className="font-num font-bold text-[#8B5CF6]">+{m.points} GP</span>
                        {m.requireParentApproval && (
                          <>
                            <span>·</span>
                            <span className="text-amber-700 font-medium">부모승인</span>
                          </>
                        )}
                        {m.requireTimer && (
                          <>
                            <span>·</span>
                            <span className="text-blue-600 font-medium">타이머필수</span>
                          </>
                        )}
                      </div>
                      <p className="text-sm font-bold text-[#1E293B] mt-0.5">{m.title}</p>
                      {m.description && <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>}
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => reorderMissionTemplate(selectedDay, m.id, 'up')}
                      title="위로 이동"
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === dayMissions.length - 1}
                      onClick={() => reorderMissionTemplate(selectedDay, m.id, 'down')}
                      title="아래로 이동"
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateMissionTemplate(m.id, { active: !m.active })}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                        m.active
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-white text-slate-500'
                      }`}
                    >
                      {m.active ? '활성' : '비활성'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCopySource(m);
                        setCopyTargets([]);
                      }}
                      title="다른 요일에 복사"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      복사
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(m)}
                      title="수정"
                      className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteMissionTemplate(m.id);
                        flashNotice(`'${m.title}' 미션을 삭제했습니다.`);
                      }}
                      title="삭제"
                      className="p-2 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Weekly Snapshot Actions */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                saveLastWeekSnapshot();
                flashNotice('현재 주간 미션 구성을 백업(저장)했습니다.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[40px]"
            >
              <Save className="w-3.5 h-3.5 text-[#8B5CF6]" />
              주간 미션 전체 저장
            </button>
            <button
              type="button"
              onClick={() => {
                const ok = loadLastWeekSnapshot();
                flashNotice(ok ? '지난주 저장된 미션 구성을 불러왔습니다.' : '저장된 지난주 미션 기록이 없습니다.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[40px]"
            >
              <History className="w-3.5 h-3.5 text-slate-500" />
              지난주 미션 불러오기
            </button>
          </div>
          <p className="text-xs text-slate-500">
            등록 가능한 미션 수 제한 없음 · 사진 첨부는 완료 필수 조건으로 강제되지 않습니다.
          </p>
        </div>
      </div>

      {/* Add / Edit Mission Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMission}
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1E293B]">
                {editingId ? '미션 수정' : '새 성장 미션 등록'}
              </h3>
              <button type="button" onClick={() => setEditorOpen(false)} className="p-2 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">아이콘</label>
                <input
                  type="text"
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-center text-lg"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-600 mb-1">미션 이름 *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="예: 국어 독해 2쪽, 뮤지컬 발성 연습"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">미션 분야</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as MissionCategory })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {(Object.entries(CATEGORY_META) as Array<[MissionCategory, { label: string }]>).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">분야 직접 입력 (선택)</label>
                <input
                  type="text"
                  value={form.customCategoryName || ''}
                  onChange={(e) => setForm({ ...form, customCategoryName: e.target.value })}
                  placeholder="예: 코딩, 피아노, 한자"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">세부 활동 내용</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="아이가 이해하기 쉽게 구체적인 방법을 적어 주세요."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">목표시간(분)</label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={form.targetMinutes}
                  onChange={(e) => setForm({ ...form, targetMinutes: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">목표 분량</label>
                <input
                  type="text"
                  value={form.targetAmount}
                  onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
                  placeholder="예: 2쪽, 10개"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">지급 포인트(GP)</label>
                <input
                  type="number"
                  min={5}
                  max={300}
                  step={5}
                  value={form.points}
                  onChange={(e) => setForm({ ...form, points: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-num"
                />
              </div>
            </div>

            {/* Multi-day apply (only when creating new) */}
            {!editingId && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-600">적용할 요일</label>
                  <div className="flex gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setApplyDays(['mon', 'tue', 'wed', 'thu', 'fri'])}
                      className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      평일 전체
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplyDays(['sat', 'sun'])}
                      className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      주말 전체
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplyDays([...DAY_ORDER])}
                      className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                    >
                      매일 반복
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {DAY_ORDER.map((d) => {
                    const on = applyDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setApplyDays((prev) => (on ? prev.filter((x) => x !== d) : [...prev, d]))
                        }
                        className={`py-2 rounded-xl text-xs font-semibold border ${
                          on ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]' : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {DAY_SHORT_LABELS[d]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">시작 날짜 (선택)</label>
                <input
                  type="date"
                  value={form.startDate || ''}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">종료 날짜 (선택)</label>
                <input
                  type="date"
                  value={form.endDate || ''}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.required}
                  onChange={(e) => setForm({ ...form, required: e.target.checked })}
                  className="accent-[#8B5CF6]"
                />
                <span>필수 미션 (해제 시 선택 미션)</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.allowPhoto}
                  onChange={(e) => setForm({ ...form, allowPhoto: e.target.checked })}
                  className="accent-[#8B5CF6]"
                />
                <span>선택적 사진 첨부 허용</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.useTimer}
                  onChange={(e) => setForm({ ...form, useTimer: e.target.checked })}
                  className="accent-[#8B5CF6]"
                />
                <span>타이머 버튼 표시</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.requireTimer}
                  onChange={(e) => setForm({ ...form, requireTimer: e.target.checked })}
                  className="accent-[#8B5CF6]"
                />
                <span>타이머 측정 필수 조건</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 cursor-pointer col-span-2">
                <input
                  type="checkbox"
                  checked={form.requireParentApproval}
                  onChange={(e) => setForm({ ...form, requireParentApproval: e.target.checked })}
                  className="accent-[#8B5CF6]"
                />
                <span>부모님 승인 후 포인트 지급 (사진 없이도 승인 가능)</span>
              </label>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600"
              >
                저장하기
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Copy to Other Days Modal */}
      {copySource && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1E293B]">'{copySource.title}' 다른 요일에 복사</h3>
            <div className="flex gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setCopyTargets(['mon', 'tue', 'wed', 'thu', 'fri'].filter((d) => d !== copySource.dayOfWeek) as DayOfWeek[])}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-medium"
              >
                평일 전체
              </button>
              <button
                type="button"
                onClick={() => setCopyTargets(['sat', 'sun'].filter((d) => d !== copySource.dayOfWeek) as DayOfWeek[])}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-medium"
              >
                주말 전체
              </button>
              <button
                type="button"
                onClick={() => setCopyTargets(DAY_ORDER.filter((d) => d !== copySource.dayOfWeek))}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-medium"
              >
                나머지 모든 요일
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {DAY_ORDER.map((d) => {
                const isSelf = d === copySource.dayOfWeek;
                const on = copyTargets.includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={isSelf}
                    onClick={() => setCopyTargets((prev) => (on ? prev.filter((x) => x !== d) : [...prev, d]))}
                    className={`py-2.5 rounded-xl text-xs font-semibold border ${
                      isSelf
                        ? 'bg-slate-100 text-slate-400 border-slate-200'
                        : on
                        ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                        : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    {DAY_SHORT_LABELS[d]}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCopySource(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold">
                취소
              </button>
              <button
                type="button"
                disabled={copyTargets.length === 0}
                onClick={handleCopySubmit}
                className="px-4 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold disabled:opacity-40"
              >
                선택 요일에 복사
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Special Date Mission Modal */}
      {specialOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddSpecial} className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1E293B]">특정 날짜 특별 미션 등록</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">적용 날짜</label>
              <input type="date" required value={specialDate} onChange={(e) => setSpecialDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">특별 미션 이름</label>
              <input type="text" required value={specialTitle} onChange={(e) => setSpecialTitle(e.target.value)} placeholder="예: 학교 발표회 리허설, 가족 박물관 견학" className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">분야</label>
                <select value={specialCategory} onChange={(e) => setSpecialCategory(e.target.value as MissionCategory)} className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="dream">꿈</option>
                  <option value="arts">예체능</option>
                  <option value="korean">국어</option>
                  <option value="english">영어</option>
                  <option value="math">수학</option>
                  <option value="habit">생활습관</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">목표시간(분)</label>
                <input type="number" value={specialMinutes} onChange={(e) => setSpecialMinutes(Number(e.target.value))} className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs font-num" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">포인트(GP)</label>
                <input type="number" value={specialPoints} onChange={(e) => setSpecialPoints(Number(e.target.value))} className="w-full px-2 py-2 rounded-xl border border-slate-200 text-xs font-num" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setSpecialOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold">취소</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold">등록</button>
            </div>
          </form>
        </div>
      )}

      {/* Gemini AI Weekly Mission Recommendation Modal */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#1E293B]">
                  {aiDraftSource === 'basic' ? '기본 주간 미션 추천 (프로그램 제공 · AI 생성 아님)' : 'AI 맞춤형 주간 미션 추천'}
                </h3>
                <p className="text-xs text-slate-500">
                  {aiHealth.aiAvailable ? 'AI 연결 정상' : 'AI 미연결 · 기본 추천/직접 등록 이용 가능'} · 기존 미션을 덮어쓰지 않고 승인 시에만 추가됩니다.
                </p>
              </div>
              <button type="button" onClick={() => setAiModalOpen(false)} className="p-2 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {aiLoading ? (
                <div className="py-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#8B5CF6] mx-auto" />
                  <p className="text-sm font-semibold text-slate-700">
                    {activeChild.nickname}의 학년, 장래 희망({activeChild.dream}), 최근 활동 기록을 분석하고 있어요...
                  </p>
                </div>
              ) : aiError ? (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">AI 기능 안내 · {getAiErrorLabel(aiError.code)}</p>
                      <p className="text-xs mt-1">{aiError.message}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLoadBasicTemplate}
                    className="px-4 py-2 rounded-xl bg-white border border-amber-300 text-amber-950 text-xs font-bold hover:bg-amber-100"
                  >
                    기본 주간 미션 초안 불러오기 (프로그램 제공 · AI 생성 아님)
                  </button>
                </div>
              ) : (
                <>
                  {aiSummary && (
                    <div className="rounded-2xl bg-[#EDE9FE]/60 border border-violet-200 p-4 text-sm text-[#4C1D95]">
                      {aiSummary}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {aiDrafts.map((item, idx) => (
                      <div key={idx} className="rounded-2xl border border-slate-200 p-3.5 bg-[#F8FAFC] space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={item.dayOfWeek}
                            onChange={(e) =>
                              setAiDrafts((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, dayOfWeek: e.target.value as DayOfWeek } : x))
                              )
                            }
                            className="px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white"
                          >
                            {DAY_ORDER.map((d) => (
                              <option key={d} value={d}>{DAY_LABELS[d]}</option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) =>
                              setAiDrafts((prev) => prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
                            }
                            className="flex-1 min-w-[140px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                          />
                          <input
                            type="number"
                            value={item.targetMinutes}
                            onChange={(e) =>
                              setAiDrafts((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, targetMinutes: Number(e.target.value) } : x))
                              )
                            }
                            className="w-14 px-2 py-1 rounded-lg border border-slate-200 text-xs font-num bg-white"
                          />
                          <span className="text-xs text-slate-500">분</span>
                          <input
                            type="number"
                            value={item.points}
                            onChange={(e) =>
                              setAiDrafts((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, points: Number(e.target.value) } : x))
                              )
                            }
                            className="w-16 px-2 py-1 rounded-lg border border-slate-200 text-xs font-num bg-white"
                          />
                          <span className="text-xs text-slate-500">GP</span>
                          <button
                            type="button"
                            onClick={() => setAiDrafts((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-600"><strong>방법:</strong> {item.method}</p>
                        <p className="text-xs text-[#6D28D9]"><strong>추천 이유:</strong> {item.reason}</p>
                      </div>
                    ))}
                  </div>

                  <label className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={aiParentApproved}
                      onChange={(e) => setAiParentApproved(e.target.checked)}
                      className="w-4 h-4 accent-[#22C55E]"
                    />
                    <span className="text-xs font-semibold text-emerald-900">
                      부모님이 위 {aiDraftSource === 'ai' ? 'AI 추천' : '기본 추천'} 미션을 확인하고 승인합니다. (기존 미션은 삭제되지 않고 유지됩니다)
                    </span>
                  </label>
                </>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
              <button type="button" onClick={() => setAiModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold">
                닫기
              </button>
              {!aiLoading && aiDrafts.length > 0 && (
                <button
                  type="button"
                  disabled={!aiParentApproved}
                  onClick={handleApplyAiRecommendations}
                  className="px-5 py-2 rounded-xl bg-[#22C55E] text-white text-xs font-bold disabled:opacity-40"
                >
                  승인 후 주간계획에 추가 ({aiDrafts.length}개)
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
