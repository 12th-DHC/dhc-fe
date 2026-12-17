import { Skeleton } from "@repo/ui";

import { Tr, Td } from "../styles/SectionTable.style";

const WIDTHS = ["48px", "70%", "56px", "32px"];

function SkeletonRows({ columns, rows = 5 }: { columns: number; rows?: number }) {
  return Array.from({ length: rows }, (_, row) => (
    <Tr key={row} aria-hidden>
      {Array.from({ length: columns }, (_, column) => (
        <Td key={column}>
          <Skeleton $width={WIDTHS[column]} />
        </Td>
      ))}
    </Tr>
  ));
}

export default SkeletonRows;
