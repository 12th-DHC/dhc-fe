import styled from "@emotion/styled";
import Skeleton from "./Skeleton.style";

const Box = styled.div`
  width: 100%;
  flex-shrink: 0;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 18px;
  margin-bottom: 3%;
  border: 2px solid #f1eff6;
  border-radius: 15px;
  background-color: #ffffff;
`;

function SkeletonItem({ lineWidth = "55%" }: { lineWidth?: string }) {
  return (
    <Box aria-hidden>
      <Skeleton $width="24px" $height="24px" $radius="6px" />
      <Skeleton $width={lineWidth} />
    </Box>
  );
}

export default SkeletonItem;
