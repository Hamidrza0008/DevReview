import { Suspense } from "react";

import ResetPassword from "@/Components/Auth/ResetPassword"
import { LoginSkeleton } from "@/Components/Auth/Login"

export const metadata = {
  title: "Reset Password",
  description: "Set a new password for your DevReview account.",
};

const resetPassword = () => {
    return (
        <>
            <Suspense fallback={<LoginSkeleton />}>
                <ResetPassword />
            </Suspense>        
        </>
    )
}

export default resetPassword;