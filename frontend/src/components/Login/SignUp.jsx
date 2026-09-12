import React from 'react'
import {  ArrowRight, Calendar, CheckCircle2, Heart, Loader2, Phone, User } from 'lucide-react';

const SignUp = ({ isSuccess, isLoading, formData, handleRegister, handleChange, handleGenderSelect}) => {
  return (
    < div className="w-full flex items-center justify-center p-6 bg-white relative overflow-y-auto">
                            {/* Logo Mobile */}
                            <div className="absolute top-6 right-6 lg:hidden z-20">
                                <div className="flex items-center gap-2">
                                    <Heart className="w-6 h-6 text-emerald-600 fill-emerald-600" />
                                </div>
                            </div>

                            <div className="w-full max-w-md space-y-6 my-auto">

                                {!isSuccess ? (
                                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                                        <div className="text-center mb-8">
                                            <h2 className="text-3xl font-bold text-gray-800">Tạo tài khoản mới</h2>
                                            <p className="text-gray-500 mt-2">Điền thông tin hồ sơ tình nguyện viên của bạn.</p>
                                        </div>

                                        <form onSubmit={handleRegister} className="space-y-5">

                                            {/* Họ và tên */}
                                            <div className="form-control w-full">
                                                <label className="label pt-0 pb-1">
                                                    <span className="label-text font-medium text-gray-700">Họ và tên</span>
                                                </label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                        <User className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="text"
                                                        name="uname"
                                                        placeholder="Nguyễn Văn A"
                                                        className="input input-bordered w-full pl-10 focus:input-primary focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 bg-gray-50"
                                                        value={formData.uname}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            </div>

                                            {/* Số điện thoại & Ngày sinh (2 Cột) */}
                                            <div className="flex flex-col sm:flex-row gap-4">
                                                <div className="form-control w-full">
                                                    <label className="label pt-0 pb-1">
                                                        <span className="label-text font-medium text-gray-700">Số điện thoại</span>
                                                    </label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <Phone className="h-5 w-5 text-gray-400" />
                                                        </div>
                                                        <input
                                                            type="tel"
                                                            name="phone"
                                                            placeholder="0912 345 678"
                                                            className="input input-bordered w-full pl-10 focus:input-primary focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 bg-gray-50"
                                                            value={formData.phone}
                                                            onChange={handleChange}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="form-control w-full">
                                                    <label className="label pt-0 pb-1">
                                                        <span className="label-text font-medium text-gray-700">Ngày sinh</span>
                                                    </label>
                                                    <div className="relative">
                                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                            <Calendar className="h-5 w-5 text-gray-400" />
                                                        </div>
                                                        <input
                                                            type="date"
                                                            name="fortmatDob"
                                                            className="input input-bordered w-full pl-10 focus:input-primary focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 bg-gray-50 text-gray-600"
                                                            value={formData.fortmatDob}
                                                            onChange={handleChange}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Giới tính - Custom UI */}
                                            <div className="form-control w-full">
                                                <label className="label pt-0 pb-1">
                                                    <span className="label-text font-medium text-gray-700">Giới tính</span>
                                                </label>
                                                <div className="grid grid-cols-3 gap-3">
                                                    <div
                                                        onClick={() => handleGenderSelect('0')}
                                                        className={`cursor-pointer rounded-lg border p-3 flex flex-col items-center justify-center gap-1 transition-all
                                    ${formData.fortmatGender === '0'
                                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500'
                                                                : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                                    >
                                                        <span className="text-sm font-semibold">Nam</span>
                                                    </div>

                                                    <div
                                                        onClick={() => handleGenderSelect('1')}
                                                        className={`cursor-pointer rounded-lg border p-3 flex flex-col items-center justify-center gap-1 transition-all
                                    ${formData.fortmatGender === '1'
                                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500'
                                                                : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                                    >
                                                        <span className="text-sm font-semibold">Nữ</span>
                                                    </div>

                                                    <div
                                                        onClick={() => handleGenderSelect('2')}
                                                        className={`cursor-pointer rounded-lg border p-3 flex flex-col items-center justify-center gap-1 transition-all
                                    ${formData.fortmatGender === '2'
                                                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500'
                                                                : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                                    >
                                                        <span className="text-sm font-semibold">Khác</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Nút đăng ký */}
                                            <button
                                                type="submit"
                                                className="btn btn-primary w-full bg-emerald-600 hover:bg-emerald-700 border-none text-white text-lg shadow-lg hover:shadow-emerald-500/30 transition-all mt-4"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                                        Đang xử lý...
                                                    </>
                                                ) : (
                                                    <>
                                                        Đăng ký thành viên
                                                        <ArrowRight className="ml-2 h-5 w-5" />
                                                    </>
                                                )}
                                            </button>
                                        </form>
                                    </div>
                                ) : (
                                    /* --- SUCCESS STATE --- */
                                    <div className="card w-full bg-base-100 shadow-xl border border-emerald-100 text-center animate-in zoom-in duration-300">
                                        <div className="card-body p-10 items-center">
                                            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-4 ring-4 ring-emerald-50">
                                                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                                            </div>
                                            <h3 className="text-2xl font-bold text-gray-500">Đăng ký thành công!</h3>
                                            <p className="text-gray-400 mt-2 mb-6">
                                                Cảm ơn bạn đã tham gia.<br /> Hãy trở về trang chủ để khám phá các hoạt động tình nguyện thú vị.
                                            </p>
                                            <div className="space-y-3 w-full">
                                                <button className="btn btn-primary w-full bg-emerald-600 border-none hover:bg-emerald-700 text-white"
                                                    onClick={() => window.location.href = '/'}>
                                                    Về trang chủ
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                
                            </div>
                        </div>
  )
}

export default SignUp
