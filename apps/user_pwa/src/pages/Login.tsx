import { useState } from "react";
import { AiOutlineHome } from "react-icons/ai";
import { IoKeyOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuthStore, userLogin } from "../apis/auth";
import { getApiErrorMessage, setAuthTokens } from "../apis/baseApi";

import Input from "../components/Input";
import { Button } from "@repo/ui";

import { AutoCenterdBox, FullCenteredBox } from "../styles/Box.style";
import {
  TitleText,
  TitleDescriptionText,
  ErrorText,
} from "../styles/Text.style";

const LoginTitleBoxStyle = {
  gap: "20px",
  marginBottom: "10%",
};

const InputTitleBoxStyle = {
  gap: "20px",
  marginBottom: "8%",
};

const LoginButtonBoxStyle = {
  marginBottom: "8%",
};

const LoginDexTextStyle = {
  color: "#afafaf",
};

function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const queryClient = useQueryClient();

  const [room, setRoom] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loginMutation = useMutation({
    mutationFn: ({
      roomNumber,
      roomPassword,
    }: {
      roomNumber: number;
      roomPassword: string;
    }) => userLogin(roomNumber, roomPassword),

    onSuccess: (data) => {
      if (!data?.accessToken || !data?.refreshToken) {
        setErrorMessage("로그인 응답이 올바르지 않습니다.");
        return;
      }
      setAuthTokens(data.accessToken, data.refreshToken);
      queryClient.clear();
      login();
      navigate("/home");
    },

    onError: (error: unknown) => {
      setErrorMessage(getApiErrorMessage(error, "로그인에 실패했습니다."));
    },
  });

  const handleLoginBtnClick = () => {
    if (!room || !password) {
      setErrorMessage("모든 칸을 다 채워주세요.");
      return;
    }
    loginMutation.mutate({
      roomNumber: Number(room),
      roomPassword: password,
    });
  };

  return (
    <FullCenteredBox>
      <AutoCenterdBox style={LoginTitleBoxStyle}>
        <TitleText>로그인</TitleText>
        <TitleDescriptionText style={LoginDexTextStyle}>
          호실 번호와 비밀번호를 입력해 주세요.
        </TitleDescriptionText>
      </AutoCenterdBox>
      <AutoCenterdBox style={InputTitleBoxStyle}>
        <Input
          title={"호실 번호"}
          placeholder={"예) 101"}
          icon={<AiOutlineHome />}
          width={"70%"}
          isSecret={false}
          type={"number"}
          value={room}
          onChange={setRoom}
        />
        <Input
          title={"비밀번호"}
          placeholder={"비밀번호를 입력하세요."}
          icon={<IoKeyOutline />}
          width={"70%"}
          isSecret={true}
          value={password}
          onChange={setPassword}
        />
        {errorMessage && <ErrorText>{errorMessage}</ErrorText>}
      </AutoCenterdBox>
      <AutoCenterdBox style={LoginButtonBoxStyle}>
        <Button $width="70%" $fontSize="15px" onClick={handleLoginBtnClick}>
          {loginMutation.isPending ? "로그인 중..." : "로그인하기"}
        </Button>
      </AutoCenterdBox>
    </FullCenteredBox>
  );
}

export default LoginPage;
