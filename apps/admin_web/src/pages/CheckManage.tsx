import { useState } from "react";
import { Title, Desc } from "../styles/PageHeader.style";
import RoomSearch from "../components/RoomSearch";
import CheckBox from "../components/CheckBox";
import { useCheckRoom } from "../queries/useCheckRoom";
import { getErrorMessage } from "../utils/error";
import { toDateKey } from "../utils/date";
import type { RoomCheckRequest } from "../types/Check.types";
import {
  DateNav,
  DateArrowButton,
  DateLabel,
  CheckSection,
  StudentColumn,
  StudentColumnTitle,
  SaveRow,
  SaveButton,
  SaveFeedback,
  GroupTitle,
} from "../styles/CheckManage.style";

const ROOM_RANGES = [
  [102, 107],
  [201, 206],
  [209, 210],
  [212, 214],
  [301, 307],
  [318, 327],
  [400, 403],
  [406, 423],
  [501, 518],
];
const ROOMS = ROOM_RANGES.flatMap(([start, end]) =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i),
);

const COMMON_ITEMS: string[] = [];
const IND_ITEMS: string[] = [];
const ITEM_GROUPS = [
  { key: "common", title: "공통 항목", items: COMMON_ITEMS },
  { key: "ind", title: "개인 항목", items: IND_ITEMS },
];
const STUDENTS = ["A", "B"];
const HAS_ITEMS = COMMON_ITEMS.length > 0 && IND_ITEMS.length > 0;

function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function formatDateLabel(date: Date, isToday: boolean) {
  const label = date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
  return isToday ? `${label} · 오늘` : label;
}

function CheckManage() {
  const today = startOfDay(new Date());

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedRoom, setSelectedRoom] = useState(ROOMS[0]);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [savedChecks, setSavedChecks] = useState<Record<string, string>>({});

  const {
    mutate: checkRoom,
    isPending,
    data: saveData,
    error: saveError,
    variables,
  } = useCheckRoom();

  const dateKey = toDateKey(selectedDate);
  const isToday = dateKey === toDateKey(today);
  const targetKey = `${dateKey}-${selectedRoom}`;

  const getItemKey = (alpha: string, idx: number) =>
    `${targetKey}-${alpha}-${idx}`;

  const snapshot = [...checkedItems]
    .filter((key) => key.startsWith(`${targetKey}-`))
    .sort()
    .join(",");
  const isDirty = savedChecks[targetKey] !== snapshot;

  const isCurrentResult =
    variables?.roomNumber === selectedRoom && variables.body.date === dateKey;
  const errorMessage = isCurrentResult ? getErrorMessage(saveError) : null;

  const changeCheck = (
    _room: number,
    idx: number,
    alpha: string,
    status: boolean,
  ) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      const key = getItemKey(alpha, idx);
      if (status) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  };

  const getNotpassReason = (alpha: string, items: string[]) =>
    items
      .flatMap((_, idx) =>
        checkedItems.has(getItemKey(alpha, idx)) ? [idx + 1] : [],
      )
      .join("/");

  const buildRequest = (): RoomCheckRequest => {
    const a = getNotpassReason("A-common", COMMON_ITEMS);
    const aInd = getNotpassReason("A-ind", IND_ITEMS);
    const b = getNotpassReason("B-common", COMMON_ITEMS);
    const bInd = getNotpassReason("B-ind", IND_ITEMS);

    return {
      date: dateKey,
      aPassed: a === "",
      aNotpassReason: a,
      aIndPassed: aInd === "",
      aIndNotpassReason: aInd,
      bPassed: b === "",
      bNotpassReason: b,
      bIndPassed: bInd === "",
      bIndNotpassReason: bInd,
    };
  };

  const handleSave = () => {
    if (!isDirty || isPending || !HAS_ITEMS) return;
    checkRoom(
      { roomNumber: selectedRoom, body: buildRequest() },
      {
        onSuccess: () =>
          setSavedChecks((prev) => ({ ...prev, [targetKey]: snapshot })),
      },
    );
  };

  return (
    <>
      <Title>청소 관리</Title>
      <Desc>날짜와 호실을 선택해 A·B 학생 담당 항목을 수정하세요</Desc>

      <DateNav>
        <DateArrowButton
          aria-label="이전 날짜"
          onClick={() => setSelectedDate((d) => addDays(d, -1))}
        >
          ‹
        </DateArrowButton>

        <DateLabel $isToday={isToday}>
          {formatDateLabel(selectedDate, isToday)}
        </DateLabel>

        <DateArrowButton
          aria-label="다음 날짜"
          disabled={isToday}
          onClick={() => setSelectedDate((d) => addDays(d, 1))}
        >
          ›
        </DateArrowButton>
      </DateNav>

      <RoomSearch
        rooms={ROOMS}
        selectedRoom={selectedRoom}
        setSelectedRoom={setSelectedRoom}
      />

      <CheckSection>
        {STUDENTS.map((student) => (
          <StudentColumn key={student}>
            <StudentColumnTitle>{student} 학생 담당</StudentColumnTitle>
            {ITEM_GROUPS.map((group) => (
              <div key={group.key}>
                <GroupTitle>{group.title}</GroupTitle>
                {group.items.map((text, idx) => (
                  <CheckBox
                    key={text}
                    text={text}
                    idx={idx}
                    room={selectedRoom}
                    alpha={`${student}-${group.key}`}
                    status={checkedItems.has(
                      getItemKey(`${student}-${group.key}`, idx),
                    )}
                    changeCheck={changeCheck}
                  />
                ))}
              </div>
            ))}
          </StudentColumn>
        ))}
      </CheckSection>

      <SaveRow>
        {errorMessage && <SaveFeedback>{errorMessage}</SaveFeedback>}
        {isCurrentResult && !isDirty && saveData && (
          <SaveFeedback $success>{saveData.message}</SaveFeedback>
        )}
        <SaveButton
          type="button"
          $dirty={isDirty && HAS_ITEMS}
          disabled={isPending || !HAS_ITEMS}
          onClick={handleSave}
        >
          {isPending ? "저장 중..." : isDirty ? "저장" : "저장됨"}
        </SaveButton>
      </SaveRow>
    </>
  );
}

export default CheckManage;
