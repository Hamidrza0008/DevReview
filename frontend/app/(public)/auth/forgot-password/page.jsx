import { Suspense } from "react";
import ForgotPassword from "@/Components/Auth/ForgotPassword"
import { LoginSkeleton } from "@/Components/Auth/Login"

export const metadata = {
  title: "Forgot Password",
  description: "Reset your DevReview account password.",
};

const ForgotPasswordPage = () => {
    return (
        <>
            <Suspense fallback={<LoginSkeleton />}>
                <ForgotPassword />
            </Suspense>
        </>
    )
}
export default ForgotPasswordPage;