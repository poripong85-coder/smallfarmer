import { redirect } from "next/navigation";

/** 내 농장은 홈과 한 화면이 되었다. 예전 주소로 들어오면 홈으로 보낸다. */
export default function FarmPage() {
  redirect("/home");
}
