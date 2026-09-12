import React from 'react'
import { ArrowLeft, ShieldCheck, Timer, Loader2 } from 'lucide-react';

const OtpField = ({email, otp,inputRefs, isLoading, countdown, setStep, handlePaste, handleOtpChange, handleKeyDown, handleVerifyOtp, handleResendOtp}) => {
  return (
    <div className="card w-full bg-base-100 shadow-xl border border-gray-100 animate-in fade-in zoom-in duration-300">
                            <div className="card-body p-8">
                                {/* Back Button */}
                                <button
                                    onClick={() => setStep('login')}
                                    className="btn btn-sm btn-ghost btn-circle absolute left-4 top-4 text-gray-400 hover:text-emerald-600"
                                    title="Quay lại"
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                </button>

                                <div className="text-center mb-6">
                                    <div className="bg-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <ShieldCheck className="w-8 h-8 text-emerald-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-100">Xác thực OTP</h2>
                                    <p className="text-gray-300 mt-2 text-sm">
                                        Mã xác thực 6 số đã được gửi tới <br />
                                        <span className="font-semibold text-emerald-500">{email}</span>
                                    </p>
                                </div>

                                <div className="space-y-6">
                                    {/* OTP Inputs */}
                                    <div className="flex justify-between gap-2" onPaste={handlePaste}>
                                        {otp.map((digit, index) => (
                                            <input
                                                key={index}
                                                ref={el => inputRefs.current[index] = el}
                                                type="text"
                                                maxLength="1"
                                                value={digit}
                                                onChange={(e) => handleOtpChange(index, e.target.value)}
                                                onKeyDown={(e) => handleKeyDown(index, e)}
                                                className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-2xl font-bold border-2 rounded-lg focus:outline-none transition-all
                          ${digit
                                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                        : 'border-gray-200 bg-gray-50 text-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200'
                                                    }`}
                                            />
                                        ))}
                                    </div>

                                    {/* Warning Expiry */}
                                    <div className="flex items-center justify-center gap-2 text-amber-600 bg-amber-50 p-2 rounded-lg">
                                        <Timer className="w-4 h-4" />
                                        Mã OTP sẽ hết hạn sau 3 phút
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        onClick={handleVerifyOtp}
                                        className="btn btn-primary w-full bg-emerald-600 hover:bg-emerald-700 border-none text-white text-lg shadow-lg hover:shadow-emerald-500/30 transition-all mt-4"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                Đang xác thực...
                                            </>
                                        ) : (
                                            'Xác thực'
                                        )}
                                    </button>

                                    {/* Resend Timer */}
                                    <div className="text-center text-sm">
                                        {countdown > 0 ? (
                                            <p className="text-gray-400">
                                                Gửi lại mã sau <span className="font-mono font-bold text-gray-600">{countdown}s</span>
                                            </p>
                                        ) : (
                                            <button
                                                onClick={handleResendOtp}
                                                className="text-emerald-600 hover:text-emerald-700 font-semibold hover:underline cursor-pointer"
                                            >
                                                Gửi lại mã OTP
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
  )
}

export default OtpField
