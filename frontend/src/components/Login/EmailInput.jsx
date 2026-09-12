import React from 'react'
import { ArrowRight } from 'lucide-react';
import { Loader2 } from 'lucide-react';

const EmailInput = ({email, isLoading, setEmail, handleSendEmail}) => {
  return (
    <div className="card w-full bg-base-100 shadow-xl border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="card-body p-8">
                                <div className="text-center mb-6">
                                    <h2 className="text-3xl font-bold text-gray-700">Đăng nhập</h2>
                                    <p className="text-gray-500 mt-2">Nhập email để bắt đầu.</p>
                                </div>

                                <form onSubmit={handleSendEmail} className="space-y-6">
                                    <div className="form-control w-full">
                                        <label className="label">
                                            <span className="label-text font-medium text-gray-500 mb-1.5">Email của bạn</span>
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="email"
                                                placeholder="nguyenvan@example.com"
                                                className="input input-bordered w-full focus:input-primary pl-3 outline-0 focus:ring-2 focus:border-0 bg-gray-50"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                disabled={isLoading}
                                                autoFocus
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-primary w-full bg-emerald-600 hover:bg-emerald-700 border-none text-white text-lg shadow-lg hover:shadow-emerald-500/30 transition-all"
                                        disabled={isLoading}
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                Đang xử lý...
                                            </>
                                        ) : (
                                            <>
                                                Tiếp tục với Email
                                                <ArrowRight className="h-5 w-5" />
                                            </>
                                        )}
                                    </button>
                                </form>

                                {/* <div className="divider text-gray-400 text-sm">Hoặc</div>
                                {/* Social Login Buttons}
                                <button className="btn btn-outline w-full border-gray-200 hover:bg-gray-50 normal-case hover:text-gray-700 text-white font-bold">
                                    Google/ <span className=" text-blue-500">Facebook</span>
                                </button> */}
                            </div>
                        </div>
  )
}

export default EmailInput
