"use client";

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { REGEXP_ONLY_DIGITS } from "input-otp"

import { useSendVerificationEmail } from '@/hooks/use-send-verification';

const Page = () => {
    const [otp, setOtp] = useState("");
    const [pendingEmail, setPendingEmail] = useState("");
    const router = useRouter();

    const { mutate, isPending, error, data, reset } = useSendVerificationEmail();

    const handleVerifyEmail = useCallback(() => {
        mutate({ email: pendingEmail, code: otp }, {
            onSuccess: () => {
                setTimeout(() => {
                    sessionStorage.removeItem("pending_email");
                    router.push("/login");
                }, 2000);
            }
        });
    }, [mutate, otp, router]);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                reset();
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [mutate, error, reset]);

    useEffect(() => {
        const email = sessionStorage.getItem("pending_email") ?? "";
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (email) setPendingEmail(email);
    }, []);

    return (
        <>
            <div className='w-full max-w-sm'>
                <h1 className="text-2xl font-semibold">Verify Your Login</h1>
                <p className='mt-1 text-sm text-muted-foreground'>Enter the verification code we sent to your email address: {pendingEmail}</p>
                <div className='mt-8 space-y-2.5 w-full'>
                    <Label htmlFor="otp">Enter OTP</Label>
                    <InputOTP
                        maxLength={6}
                        value={otp}
                        onChange={(otp) => setOtp(otp)}
                        pattern={REGEXP_ONLY_DIGITS}
                    >
                        <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-10 *:data-[slot=input-otp-slot]:w-10 *:data-[slot=input-otp-slot]:text-base">
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                        </InputOTPGroup>
                    </InputOTP>
                </div>
                {data?.message && (
                    <p role="alert" className="text-sm text-destructive mt-2.5">{data?.message}</p>
                )}
                {error && (
                    <p role="alert" className="text-sm text-destructive mt-2.5">{error.message}</p>
                )}
                <Button type="button" disabled={isPending} className="w-full mt-5" onClick={handleVerifyEmail}>
                    {isPending ? "Verifying..." : "Verify"}
                </Button>
            </div>
        </>
    )
}

export default Page
