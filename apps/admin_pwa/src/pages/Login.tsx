import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useLogin } from "../queries/useLogin";
import { isAuthenticated } from "../utils/auth";
import { getErrorMessage } from "../utils/error";
import {
  LoginWrapper,
  LoginCard,
  Title,
  Desc,
  Field,
  Label,
  IdInput,
  PasswordInput,
  ErrorText,
  LoginButton,
} from "../styles/index";

function Login() {
  const navigate = useNavigate();
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const notice: string | undefined = useLocation().state?.notice;

  const { mutate, isPending, error } = useLogin(() => navigate("/main"));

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
    return <Navigate to="/main" replace />;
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

export default Login;
