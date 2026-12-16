import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import styled from "@emotion/styled";

import { useLogin } from "../queries/useLogin";

import { isAuthenticated } from "../utils/auth";
import { getErrorMessage } from "../utils/error";

function Login() {
  const navigate = useNavigate();
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const notice: string | undefined = useLocation().state?.notice;

  const { mutate, isPending, error } = useLogin(() => navigate("/"));

  const errorMessage = inputError ?? getErrorMessage(error) ?? notice;

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (isPending) return;

    if (!adminUsername.trim() || !adminPassword) {
      setInputError("아이디와 비밀번호를 모두 입력해주세요.");
      return;
    }
    setInputError(null);
    mutate({ adminUsername, adminPassword });
  };

  if (isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  return (
    <LoginWrapper>
      <LoginCard>
        <Title>관리자 로그인</Title>
        <Desc>아이디와 비밀번호를 입력해 로그인하세요</Desc>

        <form onSubmit={handleLogin}>
          <Field>
            <Label>아이디</Label>
            <IdInput
              type="text"
              placeholder="아이디 입력"
              value={adminUsername}
              onChange={(e) => setAdminUsername(e.target.value.replace(/[^a-zA-Z0-9]/g, ""))}
            />
          </Field>

          <Field>
            <Label>비밀번호</Label>
            <PasswordInput
              type="password"
              placeholder="비밀번호 입력"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value.replace(/[^a-zA-Z0-9!@#$%^&*]/g, ""))}
            />
          </Field>

          {errorMessage && <ErrorText>{errorMessage}</ErrorText>} 

          <LoginButton type="submit" disabled={isPending}>
            {isPending ? "로그인 중..." : "로그인"}
          </LoginButton>
        </form>
      </LoginCard>
    </LoginWrapper>
  );
}

const LoginWrapper = styled.div`
  width: 100%;
  min-height: 100svh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7f7fb;
`;

const LoginCard = styled.div`
  width: 400px;
  min-height: 300px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: #fbfbfd;
  border: 1px solid #eee;
  border-radius: 16px;
  padding: 48px 32px;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: #000;
  text-align: center;
  margin: 0 0 8px;
`;

const Desc = styled.p`
  font-size: 15px;
  color: #888;
  text-align: center;
  margin: 0 0 32px;
`;

const Field = styled.div`
  margin-bottom: 32px;
`;

const Label = styled.label`
  display: block;
  font-size: 13px;
  color: #888;
  margin-bottom: 6px;
`;

const IdInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #954ff8;
  }
`;

const PasswordInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  background: #fff;
  padding: 12px 14px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: #954ff8;
  }
`;

const ErrorText = styled.p`
  font-size: 13px;
  color: #e5484d;
  margin: -16px 0 16px;
`;

const LoginButton = styled.button`
  width: 100%;
  background: #954ff8;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 12px 0;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    background: #7f3ce0;
  }

  &:disabled {
    background: #d9c8f5;
    cursor: not-allowed;
  }
`;

export default Login;
