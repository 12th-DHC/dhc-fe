import { useEffect, useState } from "react";
import type { PeriodModalProps } from "../types/PeriodModal.types";
import {
  Overlay,
  ModalCard,
  ModalHeader,
  ModalTitle,
  CloseButton,
  MonthNav,
  MonthNavButton,
  MonthLabel,
  WeekdayRow,
  WeekRow,
  Day,
  CancelButton,
  Footer,
} from "../styles/PeriodModal.style";
import { Button } from "@repo/ui";
import { getWeekStartDate, toDateKey } from "../utils/date";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

function getCalendarWeeks(year: number, month: number) {
  return [1, 2, 3, 4, 5, 6].flatMap((week) => {
    const start = getWeekStartDate(year, month, week);
    if (!start) return [];

    const [y, m, d] = start.split("-").map(Number);
    const days = WEEKDAYS.map((_, i) => new Date(y, m - 1, d + i));
    return [{ week, days }];
  });
}

function PeriodModal({
  year,
  month,
  week,
  onConfirm,
  onClose,
}: PeriodModalProps) {
  const [view, setView] = useState({ year, month });
  const [selected, setSelected] = useState({ year, month, week });
  const todayKey = toDateKey(new Date());

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const moveMonth = (amount: number) => {
    const next = new Date(view.year, view.month - 1 + amount, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() + 1 });
  };

  return (
    <Overlay
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="기간 선택"
    >
      <ModalCard onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>기간 선택</ModalTitle>
          <CloseButton type="button" onClick={onClose} aria-label="닫기">
            ✕
          </CloseButton>
        </ModalHeader>

        <MonthNav>
          <MonthNavButton
            type="button"
            onClick={() => moveMonth(-1)}
            aria-label="이전 달"
          >
            ‹
          </MonthNavButton>
          <MonthLabel>
            {view.year}년 {view.month}월
          </MonthLabel>
          <MonthNavButton
            type="button"
            onClick={() => moveMonth(1)}
            aria-label="다음 달"
          >
            ›
          </MonthNavButton>
        </MonthNav>

        <WeekdayRow>
          {WEEKDAYS.map((weekday) => (
            <span key={weekday}>{weekday}</span>
          ))}
        </WeekdayRow>

        {getCalendarWeeks(view.year, view.month).map((row) => {
          const isSelected =
            selected.year === view.year &&
            selected.month === view.month &&
            selected.week === row.week;

          return (
            <WeekRow
              key={row.week}
              type="button"
              $selected={isSelected}
              aria-pressed={isSelected}
              aria-label={`${view.month}월 ${row.week}주차`}
              onClick={() => setSelected({ ...view, week: row.week })}
            >
              {row.days.map((day) => (
                <Day
                  key={day.getDate()}
                  $muted={day.getMonth() + 1 !== view.month}
                  $today={toDateKey(day) === todayKey}
                >
                  {day.getDate()}
                </Day>
              ))}
            </WeekRow>
          );
        })}

        <Footer>
          <CancelButton type="button" onClick={onClose}>
            취소
          </CancelButton>
          <Button
            $width="50%"
            $padding="12px 0"
            $fontSize="15px"
            type="button"
            onClick={() =>
              onConfirm(selected.year, selected.month, selected.week)
            }
          >
            적용
          </Button>
        </Footer>
      </ModalCard>
    </Overlay>
  );
}

export default PeriodModal;
