import { useEffect, useState } from "react";
import { IoKeyOutline, IoPersonOutline } from "react-icons/io5";
import { MdOutlineEmail } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import styled from "@emotion/styled";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { useAuthStore } from "../apis/auth";
import { changePassword, getUserInfo, registerEmail, registerName } from "../apis/user";
import { getApiErrorMessage } from "../apis/baseApi";

import Navbar from "../components/Navbar";
import TitleBar from "../components/TitleBar";
import Input from "../components/Input";
import { Button, Skeleton } from "@repo/ui";

import { GrayInnerBox, PageBox, ScrollBox } from "../styles/Box.style";

const SettingBoxStyle = {
  marginBottom: "7%",
};

const inputTitleSize = "13px";

function SettingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);

  const [nowPassword, setNowPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [stuAEmail, setStuAEmail] = useState("");
  const [stuBEmail, setStuBEmail] = useState("");
  const [stuAName, setStuAName] = useState("");
  const [stuBName, setStuBName] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [nameMessage, setNameMessage] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [nameError, setNameError] = useState("");

  const userInfoQuery = useQuery({
    queryKey: ["userInfo"],
    queryFn: getUserInfo,
  });

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: (data) => {
      setPasswordError("");
      setPasswordMessage(data.message || "비밀번호가 변경되었습니다.");
      setNowPassword("");
      setNewPassword("");
    },
    onError: (error: unknown) => {
      setPasswordMessage("");
      setPasswordError(getApiErrorMessage(error, "비밀번호 변경에 실패했습니다."));
    },
  });

  const emailMutation = useMutation({
    mutationFn: async () => {
      const aemail = stuAEmail.trim();
      const bemail = stuBEmail.trim();
      const requests: Promise<string>[] = [];
      if (aemail) requests.push(registerEmail({ area: "A", email: aemail }));
      if (bemail) requests.push(registerEmail({ area: "B", email: bemail }));
      if (requests.length === 0) {
        throw new Error("등록할 이메일을 입력해주세요.");
      }
      await Promise.all(requests);
    },
    onSuccess: async () => {
      setEmailError("");
      setEmailMessage("이메일이 저장되었습니다.");
      await queryClient.invalidateQueries({ queryKey: ["userInfo"] });
    },
    onError: (error: unknown) => {
      setEmailMessage("");
      if (error instanceof Error && !isAxiosError(error)) {
        setEmailError(error.message);
        return;
      }
      setEmailError(getApiErrorMessage(error, "이메일 저장에 실패했습니다."));
    },
  });

  const nameMutation = useMutation({
    mutationFn: async () => {
      const aname = stuAName.trim();
      const bname = stuBName.trim();
      const requests: Promise<string>[] = [];
      if (aname) requests.push(registerName({ area: "A", name: aname }));
      if (bname) requests.push(registerName({ area: "B", name: bname }));
      if (requests.length === 0) {
        throw new Error("등록할 이름을 입력해주세요.");
      }
      await Promise.all(requests);
    },
    onSuccess: async () => {
      setNameError("");
      setNameMessage("이름이 저장되었습니다.");
      await queryClient.invalidateQueries({ queryKey: ["userInfo"] });
    },
    onError: (error: unknown) => {
      setNameMessage("");
      if (error instanceof Error && !isAxiosError(error)) {
        setNameError(error.message);
        return;
      }
      setNameError(getApiErrorMessage(error, "이름 저장에 실패했습니다."));
    },
  });

  useEffect(() => {
    setStuAEmail(userInfoQuery.data?.aemail ?? "");
    setStuBEmail(userInfoQuery.data?.bemail ?? "");
  }, [userInfoQuery.data?.aemail, userInfoQuery.data?.bemail]);

  useEffect(() => {
    setStuAName(userInfoQuery.data?.aname ?? "");
    setStuBName(userInfoQuery.data?.bname ?? "");
  }, [userInfoQuery.data?.aname, userInfoQuery.data?.bname]);

  const handleChangePasswordClick = () => {
    const roomNumber = userInfoQuery.data?.roomNumber;
    if (!roomNumber) {
      setPasswordError("사용자 정보를 불러오지 못했습니다. 다시 로그인 후 시도해주세요.");
      return;
    }
    if (!nowPassword || !newPassword) {
      setPasswordError("현재 비밀번호와 새 비밀번호를 입력해주세요.");
      return;
    }
    setPasswordMessage("");
    setPasswordError("");
    passwordMutation.mutate({
      roomNumber,
      currentPassword: nowPassword,
      newPassword,
    });
  };

  const handleChangeEmailClick = () => {
    setEmailMessage("");
    setEmailError("");
    emailMutation.mutate();
  };

  const handleChangeNameClick = () => {
    setNameMessage("");
    setNameError("");
    nameMutation.mutate();
  };

  const roomNumber = userInfoQuery.data?.roomNumber;
  const aRegistered = userInfoQuery.data?.aemail?.trim();
  const bRegistered = userInfoQuery.data?.bemail?.trim();
  const aName = userInfoQuery.data?.aname?.trim();
  const bName = userInfoQuery.data?.bname?.trim();

  return (
    <PageBox>
      <ScrollBox>
        <TitleBar title={"설정"} description={"이름, 이메일, 호실 비밀번호를 설정하세요."} />
        <GrayInnerBox style={SettingBoxStyle}>
          <TitleText>비밀번호 변경</TitleText>
          <SubText>
            {userInfoQuery.isLoading ? (
              <Skeleton $width="70%" />
            ) : roomNumber ? (
              `${roomNumber}호 비밀번호를 변경합니다.`
            ) : (
              "호실 정보를 불러오지 못했습니다."
            )}
          </SubText>
          <Input
            title={"현재 비밀번호"}
            titleSize={inputTitleSize}
            placeholder={"현재 비밀번호"}
            icon={<IoKeyOutline />}
            width={"100%"}
            isSecret={true}
            value={nowPassword}
            titleColor={"#383838"}
            onChange={setNowPassword}
            marginBottom={"5%"}
          />
          <Input
            title={"새 비밀번호"}
            titleSize={inputTitleSize}
            placeholder={"새 비밀번호"}
            icon={<IoKeyOutline />}
            width={"100%"}
            isSecret={true}
            value={newPassword}
            titleColor={"#383838"}
            onChange={setNewPassword}
            marginBottom={"7%"}
          />
          {passwordError && <ErrorText>{passwordError}</ErrorText>}
          {passwordMessage && <MessageText>{passwordMessage}</MessageText>}
          <Button
            $width="100%"
            $fontSize="15px"
            onClick={handleChangePasswordClick}
            disabled={passwordMutation.isPending}
          >
            {passwordMutation.isPending ? "변경 중..." : "비밀번호 변경하기"}
          </Button>
        </GrayInnerBox>
        <GrayInnerBox style={SettingBoxStyle}>
          <TitleText>학생 이름 등록</TitleText>
          <SubText>
            {userInfoQuery.isLoading ? (
              <Skeleton $width="70%" />
            ) : (
              `A: ${aName || "미등록"} / B: ${bName || "미등록"}`
            )}
          </SubText>
          <Input
            title={"A 학생 이름"}
            titleSize={inputTitleSize}
            placeholder={"이름"}
            icon={<IoPersonOutline />}
            width={"100%"}
            isSecret={false}
            value={stuAName}
            titleColor={"#383838"}
            onChange={setStuAName}
            marginBottom={"5%"}
          />
          <Input
            title={"B 학생 이름"}
            titleSize={inputTitleSize}
            placeholder={"이름"}
            icon={<IoPersonOutline />}
            width={"100%"}
            isSecret={false}
            value={stuBName}
            titleColor={"#383838"}
            onChange={setStuBName}
            marginBottom={"7%"}
          />
          {nameError && <ErrorText>{nameError}</ErrorText>}
          {nameMessage && <MessageText>{nameMessage}</MessageText>}
          <Button
            $width="100%"
            $fontSize="15px"
            onClick={handleChangeNameClick}
            disabled={nameMutation.isPending}
          >
            {nameMutation.isPending ? "저장 중..." : "이름 저장하기"}
          </Button>
        </GrayInnerBox>
        <GrayInnerBox style={SettingBoxStyle}>
          <TitleText>알림 이메일 등록</TitleText>
          <SubText>
            {userInfoQuery.isLoading ? (
              <Skeleton $width="70%" />
            ) : (
              `A: ${aRegistered || "미등록"} / B: ${bRegistered || "미등록"}`
            )}
          </SubText>
          <Input
            title={"A 학생 이메일"}
            titleSize={inputTitleSize}
            placeholder={"A@example.com"}
            icon={<MdOutlineEmail />}
            width={"100%"}
            isSecret={false}
            value={stuAEmail}
            titleColor={"#383838"}
            onChange={setStuAEmail}
            marginBottom={"5%"}
          />
          <Input
            title={"B 학생 이메일"}
            titleSize={inputTitleSize}
            placeholder={"B@example.com"}
            icon={<MdOutlineEmail />}
            width={"100%"}
            isSecret={false}
            value={stuBEmail}
            titleColor={"#383838"}
            onChange={setStuBEmail}
            marginBottom={"7%"}
          />
          {emailError && <ErrorText>{emailError}</ErrorText>}
          {emailMessage && <MessageText>{emailMessage}</MessageText>}
          <Button
            $width="100%"
            $fontSize="15px"
            onClick={handleChangeEmailClick}
            disabled={emailMutation.isPending}
          >
            {emailMutation.isPending ? "저장 중..." : "이메일 저장하기"}
          </Button>
        </GrayInnerBox>
        <GrayInnerBox style={{ marginBottom: "7%" }}>
          <Button
            $width="100%"
            $fontSize="15px"
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
            style={{ backgroundColor: "#ff4444" }}
          >
            로그아웃
          </Button>
        </GrayInnerBox>
      </ScrollBox>
      <Navbar selected={"setting"} />
    </PageBox>
  );
}

const TitleText = styled.p`
  font-weight: bold;
  margin: 0;
  font-size: 16px;
  margin-bottom: 6%;
`;

const MessageText = styled.p`
  margin: 0 0 5% 0;
  font-size: 13px;
  color: #5f8f5f;
`;

const ErrorText = styled.p`
  margin: 0 0 5% 0;
  font-size: 13px;
  color: #e21616;
`;

const SubText = styled.p`
  margin: -2% 0 5% 0;
  font-size: 12px;
  color: #8a8a8a;
  line-height: 1.5;
`;

export default SettingPage;
