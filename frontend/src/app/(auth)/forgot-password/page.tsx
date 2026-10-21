"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EyeIcon, EyeOffIcon } from "lucide-react";

import { useSendResetCodeEmail } from "@/hooks/use-send-reset-code";

type ForgotPasswordData = {
    email?: string;
    reset_code: string;
    password: string;
    confirm_password: string;
}

const Page = () => {
    const [sendEmailForm, setSendEmailForm] = useState(true)
    const [formData, setFormData] = useState<ForgotPasswordData>({
        email: "",
        reset_code: "",
        password: "",
        confirm_password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { email, reset_code, password, confirm_password } = formData;
    const { mutate: sendEmail, isPending, error, reset } = useSendResetCodeEmail();

    const togglePassword = () => {
        setShowPassword((prev) => !prev);
    }
    const toggleConfirmPassword = () => {
        setShowConfirmPassword((prev) => !prev);
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSendEmail = (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) return;

        sendEmail(email, {
            onSuccess: () => {
                setSendEmailForm(false)
            }
        });
    }

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                reset();
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, [error])

    return (
        <>
            <div className="w-full max-w-sm">
                <h1 className="text-2xl font-semibold">Update Your Password</h1>
                <form className="mt-8 space-y-4" onSubmit={handleSendEmail}>
                    {sendEmailForm ? (
                        <div className="space-y-1.5">
                            <Label htmlFor="email">Email</Label>
                            <Input type="email" name="email" autoComplete="email" value={email} onChange={handleInputChange} />
                        </div>
                    ) : (
                        <>
                            <div className="space-y-1.5">
                                <Label htmlFor="reset_code">Reset Code</Label>
                                <Input type="tel" name="reset_code" autoComplete="code" value={reset_code} onChange={handleInputChange} />
                            </div>
                            <div className="relative space-y-1.5">
                                <Label htmlFor="password">Password</Label>
                                <Input type={showPassword ? "text" : "password"} name="password" value={password} autoComplete="new-password" onChange={handleInputChange}
                                />
                                <button
                                    type="button"
                                    onClick={togglePassword}
                                    className="absolute top-[25px] right-0 flex items-center pr-3 text-sm text-muted-foreground hover:text-stone-900"
                                >
                                    {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                                </button>
                            </div>
                            <div className="relative space-y-1.5">
                                <Label htmlFor="confirm_password">Confirm Password</Label>
                                <Input type={showConfirmPassword ? "text" : "password"} name="confirm_password" value={confirm_password} autoComplete="new-password" onChange={handleInputChange}
                                />
                                <button
                                    type="button"
                                    onClick={toggleConfirmPassword}
                                    className="absolute top-[25px] right-0 flex items-center pr-3 text-sm text-muted-foreground hover:text-stone-900"
                                >
                                    {showConfirmPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
                                </button>
                            </div>
                        </>
                    )}
                    {error?.message && (
                        <p role="alert" className="text-sm text-destructive">{error?.message}</p>
                    )}
                    {sendEmailForm ? (
                        <Button type="submit" className="w-full">
                            {isPending ? "Sending..." : "Send Email"}
                        </Button>
                    ) : (
                        <Button type="submit" className="w-full">
                            Update
                        </Button>
                    )}
                </form>
            </div>
        </>
    )
}

export default Page
