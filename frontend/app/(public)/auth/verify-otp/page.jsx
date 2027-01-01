import { Suspense } from "react";
import VerifyOtp from "@/Components/Auth/VerifyOtp"
import { LoginSkeleton } from "@/Components/Auth/Login"

export const metadata = {
  title: "Verify Email",
  description: "Verify your email address to complete your DevReview account setup.",
};

const verifyOtp = () => {
    return (
        <>
            <Suspense fallback={<LoginSkeleton />}>
                <VerifyOtp />
            </Suspense>
        </>
    )
}

export default verifyOtp;