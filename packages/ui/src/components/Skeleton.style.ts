import styled from "@emotion/styled";
import { keyframes } from "@emotion/react";

const shimmer = keyframes`
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
`;

const Skeleton = styled.span<{
  $width?: string;
  $height?: string;
  $radius?: string;
}>`
  display: inline-block;
  flex-shrink: 0;
  max-width: 100%;
  width: ${({ $width }) => $width ?? "100%"};
  height: ${({ $height }) => $height ?? "12px"};
  border-radius: ${({ $radius }) => $radius ?? "4px"};
  background: linear-gradient(90deg, #e9e8ef 35%, #efeef4 50%, #e9e8ef 65%);
  background-size: 200% 100%;
  vertical-align: middle;
  animation: ${shimmer} 2.8s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export default Skeleton;
