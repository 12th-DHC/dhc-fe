export type PeriodModalProps = {
  year: number;
  month: number;
  week: number;
  onConfirm: (year: number, month: number, week: number) => void;
  onClose: () => void;
};
