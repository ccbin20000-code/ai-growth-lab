import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  RotateCcw,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { PhotoAttachmentField } from '../components/PhotoAttachmentField';
import { useApp } from '../context/AppContext';
import { CATEGORY_META } from '../data/catalogs';
import {
  compareWithToday,
  DAY_LABELS,
  DAY_SHORT_LABELS,
  DAY_THEMES,
  formatKoreanDate,
  formatShortMonthDay,
  getDayOfWeekFromDate,
  getWeekDates,
} from '../lib/dateKst';
import type { MissionStatus } from '../types/growth';

const STATUS_LABEL: Record<MissionStatus, { label: string; cls: string }> = {
  not_started: { label: '시작 전', cls: 'text-slate-500' },
  in_progress: { label: '진행 중', cls: 'text-blue-600' },
  completed: { label: '완료', cls: 'text-[#22C55E]' },
  pending_approval: { label: '부모님 확인 대기', cls: 'text-amber-600' },
  approved: { label: '승인 완료', cls: 'text-emerald-700' },
  rest_day: { label: '휴식일', cls: 'text-emerald-600' },
};

export const MissionsPage: React.FC = () => {
  const {
    activeChild,
    todayKst,
    getMissionsForDate,
    completeMission,
    cancelMissionCompletion,
    updateMissionNote,
    addMissionAttachment,
    removeMissionAttachment,
    startTimer,
  } = useApp();
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState(todayKst);
  const [expandedPhotoId, setExpandedPhotoId] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const weekDates = useMemo(() => getWeekDates(todayKst, 0), [todayKst]);
  const dateRel = compareWithToday(selectedDate, todayKst);
  const dow = getDayOfWeekFromDate(selectedDate);
  const { isRestDay, templates, records } = getMissionsForDate(selectedDate);

  const completedCount = templates.filter((t) => {
    const r = records[t.id];
    return r && (r.status === 'completed' || r.status === 'approved');
  }).length;

  const totalPointsPossible = templates.reduce((sum, t) => sum + t.points, 0);
  const earnedPointsForDay = templates.reduce((sum, t) => {
    const r = records[t.id];
    return r && (r.status === 'completed' || r.status === 'approved') ? sum + t.points : sum;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#8B5CF6]">한국 표준시(Asia/Seoul) 자동 연동</p>
          <h1 className="text-2xl font-bold text-[#1E293B] mt-0.5">오늘의 성장 미션</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {formatKoreanDate(selectedDate)} · {DAY_THEMES[dow]}
          </p>
        </div>

        <Link
          to="/mission-settings"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 min-h-[44px] whitespace-nowrap"
        >
          <Sliders className="w-4 h-4 text-[#8B5CF6]" />
          미션 설정 연구소
        </Link>
      </div>

      {/* Weekly Day Selector Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-7 gap-1.5">
        {weekDates.map(({ date, dayOfWeek }) => {
          const isSelected = date === selectedDate;
          const isToday = date === todayKst;
          return (
            <button
              key={date}
              type="button"
              onClick={() => {
                setSelectedDate(date);
                setFeedbackError(null);
              }}
              className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl text-xs font-semibold transition-colors min-h-[56px] ${
                isSelected
                  ? 'bg-[#8B5CF6] text-white'
                  : isToday
                  ? 'bg-[#EDE9FE] text-[#6D28D9]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{DAY_SHORT_LABELS[dayOfWeek]}</span>
              <span className="font-num text-[11px] mt-0.5 opacity-90">{formatShortMonthDay(date)}</span>
              {isToday && <span className="text-[10px] mt-0.5">오늘</span>}
            </button>
          );
        })}
      </div>

      {/* Past / Future Date Context Banner */}
      {dateRel > 0 && (
        <div className="rounded-2xl bg-slate-100 border border-slate-200 px-4 py-3 text-sm text-slate-700 flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            <strong>예정된 미래 날짜 ({DAY_LABELS[dow]})</strong>입니다. 예정된 미션 내용을 미리 확인할 수 있지만, 미래 미션을 미리 완료하여 포인트를 받을 수는 없습니다.
          </span>
        </div>
      )}

      {dateRel < 0 && (
        <div className="rounded-2xl bg-blue-50/70 border border-blue-200 px-4 py-3 text-sm text-blue-900">
          <strong>지난 날짜의 실제 수행 기록 ({formatKoreanDate(selectedDate)})</strong>입니다. 과거 기록은 미션 설정을 변경해도 그대로 보존됩니다.
        </div>
      )}

      {feedbackError && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{feedbackError}</span>
        </div>
      )}

      {/* Day Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">완료 미션</p>
          <p className="text-lg font-bold font-num text-[#1E293B] mt-0.5">
            {isRestDay ? '휴식일' : `${completedCount} / ${templates.length}개`}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">획득 / 가능 포인트</p>
          <p className="text-lg font-bold font-num text-[#8B5CF6] mt-0.5">
            {earnedPointsForDay} / {totalPointsPossible} GP
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-xs text-slate-500">목표 활동시간</p>
          <p className="text-lg font-bold font-num text-[#1E293B] mt-0.5">
            {templates.reduce((s, t) => s + t.targetMinutes, 0)}분
          </p>
        </div>
      </div>

      {/* Mission Cards */}
      {isRestDay ? (
        <div className="rounded-3xl bg-white border border-emerald-200 p-8 text-center space-y-2">
          <p className="text-lg font-bold text-emerald-900">오늘은 편안한 휴식일입니다</p>
          <p className="text-sm text-slate-600">휴식일은 미션 미완료나 실패로 계산되지 않습니다. 가족과 즐거운 시간을 보내세요!</p>
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <p className="text-base font-bold text-slate-700">이 요일에 등록된 미션이 없습니다.</p>
          <Link
            to="/mission-settings"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-semibold"
          >
            미션 설정 연구소로 이동
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {templates.map((m) => {
            const rec = records[m.id];
            const status: MissionStatus = rec?.status ?? 'not_started';
            const isDone = status === 'completed' || status === 'approved';
            const isPending = status === 'pending_approval';
            const meta = CATEGORY_META[m.category] ?? CATEGORY_META.other;
            const photoOpen = expandedPhotoId === m.id || (rec?.attachmentIds?.length ?? 0) > 0;

            return (
              <article
                key={m.id}
                className={`rounded-3xl border p-5 transition-colors ${
                  isDone ? 'bg-emerald-50/40 border-emerald-200' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0"
                      style={{ backgroundColor: meta.bgSoft }}
                    >
                      {m.icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className={`font-semibold ${meta.textClass}`}>{m.customCategoryName || meta.label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{m.required ? '필수 미션' : '선택 미션'}</span>
                        <span aria-hidden="true">·</span>
                        <span className={`font-semibold ${STATUS_LABEL[status].cls}`}>{STATUS_LABEL[status].label}</span>
                        {m.requireParentApproval && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700">부모님 확인 필요</span>
                          </>
                        )}
                      </div>

                      <h2 className="text-base sm:text-lg font-bold text-[#1E293B] mt-1">{m.title}</h2>
                      {m.description && <p className="text-sm text-slate-600 mt-1">{m.description}</p>}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2 font-num">
                        <span>목표시간: {m.targetMinutes}분</span>
                        <span>목표분량: {m.targetAmount}</span>
                        <span className="font-bold text-[#8B5CF6]">+{m.points} GP</span>
                        {rec && rec.actualMinutes > 0 && (
                          <span className="text-emerald-700 font-semibold">실제 활동: {rec.actualMinutes}분</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Primary Action Button */}
                  <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
                    {dateRel > 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold">
                        <Lock className="w-3.5 h-3.5" /> 예정된 미션
                      </span>
                    ) : isDone ? (
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#22C55E] text-white text-sm font-bold min-h-[44px]">
                          <CheckCircle2 className="w-4 h-4" />
                          완료됨
                        </span>
                        <button
                          type="button"
                          onClick={() => cancelMissionCompletion(selectedDate, m.id)}
                          title="완료 취소"
                          className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 min-h-[44px]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          취소
                        </button>
                      </div>
                    ) : isPending ? (
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold min-h-[44px]">
                          부모님 확인 대기 중
                        </span>
                        <button
                          type="button"
                          onClick={() => cancelMissionCompletion(selectedDate, m.id)}
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 min-h-[44px]"
                        >
                          취소
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setFeedbackError(null);
                          const res = completeMission(selectedDate, m);
                          if (!res.ok && res.error) setFeedbackError(res.error);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-sm font-bold hover:bg-violet-600 transition-colors min-h-[46px] whitespace-nowrap"
                      >
                        <Check className="w-4 h-4" />
                        완료했어요!
                      </button>
                    )}

                    {/* Secondary Utilities: Timer & Optional Photo */}
                    {dateRel <= 0 && (
                      <div className="flex items-center gap-2">
                        {m.useTimer && dateRel === 0 && !isDone && (
                          <button
                            type="button"
                            onClick={() => {
                              startTimer({
                                title: m.title,
                                category: m.category,
                                targetMinutes: m.targetMinutes,
                                missionId: m.id,
                              });
                              navigate('/timer');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[40px]"
                          >
                            <Clock className="w-3.5 h-3.5 text-[#8B5CF6]" />
                            타이머{m.requireTimer ? ' (필수)' : ''}
                          </button>
                        )}
                        {m.allowPhoto && (
                          <button
                            type="button"
                            onClick={() => setExpandedPhotoId((prev) => (prev === m.id ? null : m.id))}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[40px]"
                          >
                            <Camera className="w-3.5 h-3.5 text-slate-500" />
                            사진 (선택 사항){rec?.attachmentIds?.length ? ` · ${rec.attachmentIds.length}` : ''}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Praise message when completed */}
                {isDone && rec?.praiseMessage && (
                  <div className="mt-3 pt-3 border-t border-emerald-200/70 flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{rec.praiseMessage}</span>
                  </div>
                )}

                {/* Activity Memo */}
                {dateRel <= 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <input
                      type="text"
                      value={rec?.note ?? ''}
                      onChange={(e) => updateMissionNote(selectedDate, m, e.target.value)}
                      placeholder="활동 메모 남기기 (선택 사항 · 예: 오늘 발성할 때 호흡이 편해졌어요)"
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-xs text-slate-700 focus:outline-none focus:bg-white focus:border-[#8B5CF6]"
                    />
                  </div>
                )}

                {/* Optional Photo Attachment Drawer */}
                {photoOpen && dateRel <= 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <PhotoAttachmentField
                      childId={activeChild.id}
                      date={selectedDate}
                      missionId={m.id}
                      attachmentIds={rec?.attachmentIds ?? []}
                      onAdded={(meta) => addMissionAttachment(selectedDate, m, meta)}
                      onRemoved={(attId) => removeMissionAttachment(selectedDate, m.id, attId)}
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
