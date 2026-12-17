import { useEffect, useState } from "react";
import styled from "@emotion/styled";

import { Button, mainColor } from "@repo/ui";

import type { PeriodModalProps } from "../types/PeriodModal.types";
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
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const todayKey = toDateKey(new Date());

  const handleMonthChange = (amount: number) => {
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
            onClick={() => handleMonthChange(-1)}
            aria-label="이전 달"
          >
            ‹
          </MonthNavButton>
          <MonthLabel>
            {view.year}년 {view.month}월
          </MonthLabel>
          <MonthNavButton
            type="button"
            onClick={() => handleMonthChange(1)}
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

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(17, 24, 39, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ModalCard = styled.div`
  width: 380px;
  background: #fff;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.2);
`;

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
`;

const ModalTitle = styled.h3`
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #111827;
`;

const CloseButton = styled.button`
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #6b7280;
  font-size: 16px;
  cursor: pointer;

  &:hover {
    background: #f3f4f6;
    color: #111827;
  }
`;

const MonthNav = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const MonthNavButton = styled.button`
  width: 32px;
  height: 32px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #6b7280;
  font-size: 16px;
  cursor: pointer;

  &:hover {
    background: #f3f4f6;
  }
`;

const MonthLabel = styled.span`
  font-size: 15px;
  font-weight: 700;
  color: #111827;
`;

const WeekdayRow = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  padding: 0 1px;
  margin-bottom: 4px;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
`;

const WeekRow = styled.button<{ $selected: boolean }>`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  padding: 0;
  margin-bottom: 2px;
  border: 1px solid ${({ $selected }) => ($selected ? mainColor : "transparent")};
  border-radius: 8px;
  background: ${({ $selected }) => ($selected ? "#f3e8ff" : "transparent")};
  cursor: pointer;

  &:hover {
    border-color: ${mainColor};
  }
`;

const Day = styled.span<{ $muted: boolean; $today: boolean }>`
  line-height: 34px;
  font-size: 13px;
  font-weight: ${({ $today }) => ($today ? 800 : 500)};
  color: ${({ $muted, $today }) =>
    $today ? mainColor : $muted ? "#d1d5db" : "#374151"};
`;

const CancelButton = styled.button`
  width: 50%;
  height: 44px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  color: #374151;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: #f3f4f6;
  }
`;

const Footer = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 24px;
`;

export default PeriodModal;
