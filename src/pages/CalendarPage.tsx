import React, { useEffect, useMemo, useState } from 'react';
import { Award, ChevronLeft, ChevronRight, Moon, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STICKER_CATALOG } from '../data/catalogs';
import { formatKoreanDate, getMonthCalendarCells } from '../lib/dateKst';
import { getAttachmentsByIds, type StoredAttachmentBlob } from '../lib/indexedDb';

const WEEKDAY_HEADER = ['일', '월', '화', '수', '목', '금', '토'];

export const CalendarPage: React.FC = () => {
  const { state, activeChild, todayKst, getMissionsForDate } = useApp();

  const [initY, initM] = todayKst.split('-').map(Number);
  const [year, setYear] = useState(initY);
  const [month, setMonth] = useState(initM);
  const [selectedDate, setSelectedDate] = useState(todayKst);
  const [selectedPhotos, setSelectedPhotos] = useState<StoredAttachmentBlob[]>([]);

  const cells = useMemo(() => getMonthCalendarCells(year, month), [year, month]);

  const dayMap = useMemo(() => {
    const map = new Map<
      string,
      {
        completed: number;
        total: number;
        requiredTotal: number;
        requiredDone: number;
        minutes: number;
        gp: number;
        stickers: number;
        hasPraise: boolean;
        isRestDay: boolean;
      }
    >();

    cells.forEach(({ date }) => {
      const { isRestDay, templates, records } = getMissionsForDate(date);
      const completed = templates.filter((t) => {
        const r = records[t.id];
        return r && (r.status === 'completed' || r.status === 'approved');
      }).length;

      const requiredTpls = templates.filter((t) => t.required);
      const requiredDone = requiredTpls.filter((t) => {
        const r = records[t.id];
        return r && (r.status === 'completed' || r.status === 'approved');
      }).length;

      const minutes = state.activity_logs
        .filter((l) => l.childId === activeChild.id && l.date === date)
        .reduce((s, l) => s + l.minutes, 0);

      const gp = state.point_transactions
        .filter((t) => t.childId === activeChild.id && t.date === date && t.type === 'earn')
        .reduce((s, t) => s + t.gpDelta, 0);

      const stickers = state.child_stickers.filter((s) => s.childId === activeChild.id && s.earnedAt === date).length;
      const hasPraise = state.parent_messages.some((m) => m.childId === activeChild.id && m.date === date);

      map.set(date, {
        completed,
        total: templates.length,
        requiredTotal: requiredTpls.length,
        requiredDone,
        minutes,
        gp,
        stickers,
        hasPraise,
        isRestDay,
      });
    });

    return map;
  }, [cells, getMissionsForDate, state.activity_logs, state.point_transactions, state.child_stickers, state.parent_messages, activeChild.id]);

  const selectedDayInfo = getMissionsForDate(selectedDate);
  const selectedStats = dayMap.get(selectedDate);
  const selectedDayStickers = state.child_stickers.filter(
    (s) => s.childId === activeChild.id && s.earnedAt === selectedDate
  );
  const selectedDayPraise = state.parent_messages.filter(
    (m) => m.childId === activeChild.id && m.date === selectedDate
  );

  useEffect(() => {
    const ids = Object.values(selectedDayInfo.records).flatMap((r) => r.attachmentIds ?? []);
    if (ids.length === 0) {
      setSelectedPhotos([]);
      return;
    }
    getAttachmentsByIds(ids).then(setSelectedPhotos);
  }, [selectedDate, selectedDayInfo.records]);

  const shiftMonth = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    setYear(y);
    setMonth(m);
  };

  const goToday = () => {
    const [ty, tm] = todayKst.split('-').map(Number);
    setYear(ty);
    setMonth(tm);
    setSelectedDate(todayKst);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">참 잘했어요 성장 달력</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            필수 미션을 모두 완료한 날에는 금색 별이 반짝입니다. 휴식일은 실패로 계산되지 않습니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="이전 달"
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 min-h-[40px]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-base font-bold font-num px-3">
            {year}년 {month}월
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="다음 달"
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 min-h-[40px]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goToday}
            className="px-3.5 py-2 rounded-xl bg-[#EDE9FE] text-[#6D28D9] text-xs font-bold min-h-[40px]"
          >
            오늘
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calendar Grid */}
        <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5">
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAY_HEADER.map((w, idx) => (
              <div
                key={w}
                className={`text-center text-xs font-bold py-1.5 ${
                  idx === 0 ? 'text-rose-500' : idx === 6 ? 'text-blue-500' : 'text-slate-500'
                }`}
              >
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map(({ date, inMonth }) => {
              const info = dayMap.get(date);
              const isToday = date === todayKst;
              const isSelected = date === selectedDate;
              const allRequiredDone =
                info && !info.isRestDay && info.requiredTotal > 0 && info.requiredDone >= info.requiredTotal;
              const dayNum = Number(date.split('-')[2]);

              return (
                <button
                  key={date}
                  type="button"
                  onClick={() => setSelectedDate(date)}
                  className={`min-h-[72px] sm:min-h-[82px] p-2 rounded-2xl border text-left flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'bg-[#EDE9FE]/60 border-[#8B5CF6]'
                      : isToday
                      ? 'bg-violet-50/40 border-violet-300'
                      : inMonth
                      ? 'bg-white border-slate-200/80 hover:bg-slate-50'
                      : 'bg-slate-50/50 border-slate-100 opacity-45'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={`text-xs font-bold font-num ${isToday ? 'text-[#8B5CF6]' : 'text-slate-700'}`}>
                      {dayNum}
                    </span>
                    {allRequiredDone ? (
                      <Star className="w-4 h-4 fill-[#FBBF24] text-[#F59E0B]" />
                    ) : info?.isRestDay ? (
                      <Moon className="w-3.5 h-3.5 text-emerald-500" />
                    ) : null}
                  </div>

                  {info && (info.completed > 0 || info.gp > 0 || info.stickers > 0) && (
                    <div className="text-[10px] font-num space-y-0.5 leading-tight">
                      {info.completed > 0 && (
                        <p className="text-emerald-700 font-semibold">
                          {info.completed}/{info.total}
                        </p>
                      )}
                      {info.gp > 0 && <p className="text-[#8B5CF6] font-bold">+{info.gp}</p>}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Detail Drawer */}
        <div className="lg:col-span-4 rounded-3xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#8B5CF6]">날짜별 상세 활동기록</p>
            <h2 className="text-lg font-bold text-[#1E293B] mt-0.5">{formatKoreanDate(selectedDate)}</h2>
          </div>

          {selectedStats && (
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#F8FAFC] p-3">
                <p className="text-slate-500">완료 미션</p>
                <p className="font-bold font-num text-base text-[#1E293B] mt-0.5">
                  {selectedStats.isRestDay ? '휴식일' : `${selectedStats.completed} / ${selectedStats.total}`}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] p-3">
                <p className="text-slate-500">획득 포인트 / 시간</p>
                <p className="font-bold font-num text-base text-[#8B5CF6] mt-0.5">
                  +{selectedStats.gp} GP
                </p>
                <p className="text-[11px] text-slate-500 font-num">{selectedStats.minutes}분 활동</p>
              </div>
            </div>
          )}

          {selectedDayPraise.length > 0 && (
            <div className="rounded-2xl bg-[#EDE9FE]/50 border border-violet-200 p-3.5 text-xs text-[#4C1D95]">
              <p className="font-bold">부모님 칭찬</p>
              {selectedDayPraise.map((m) => (
                <p key={m.id} className="mt-1">{m.message}</p>
              ))}
            </div>
          )}

          {selectedDayStickers.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-slate-600 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#FBBF24]" /> 이날 획득한 스티커
              </p>
              {selectedDayStickers.map((s) => {
                const def = STICKER_CATALOG.find((d) => d.id === s.stickerId);
                return (
                  <p key={s.id} className="text-xs text-slate-700 bg-amber-50/70 border border-amber-200 rounded-xl px-3 py-2">
                    <strong>{def?.name}</strong> · {s.reason}
                  </p>
                );
              })}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-600">활동 미션 기록</p>
            {selectedDayInfo.isRestDay ? (
              <p className="text-xs text-emerald-700 bg-emerald-50 rounded-xl p-3">휴식일로 설정된 날입니다.</p>
            ) : selectedDayInfo.templates.length === 0 ? (
              <p className="text-xs text-slate-500">등록된 미션이 없습니다.</p>
            ) : (
              selectedDayInfo.templates.map((t) => {
                const rec = selectedDayInfo.records[t.id];
                const done = rec && (rec.status === 'completed' || rec.status === 'approved');
                return (
                  <div
                    key={t.id}
                    className={`p-3 rounded-xl border text-xs ${
                      done ? 'bg-emerald-50/60 border-emerald-200' : 'bg-[#F8FAFC] border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#1E293B]">{t.title}</span>
                      <span className={`font-bold ${done ? 'text-[#22C55E]' : 'text-slate-400'}`}>
                        {done ? '완료' : '미완료'}
                      </span>
                    </div>
                    {rec?.note && <p className="text-slate-500 mt-1">메모: {rec.note}</p>}
                  </div>
                );
              })
            )}
          </div>

          {selectedPhotos.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-slate-600">첨부된 활동 사진 ({selectedPhotos.length})</p>
              <div className="grid grid-cols-2 gap-2">
                {selectedPhotos.map((p) => (
                  <img
                    key={p.id}
                    src={p.dataUrl}
                    alt={p.fileName}
                    className="rounded-xl border border-slate-200 aspect-[4/3] object-cover w-full"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
