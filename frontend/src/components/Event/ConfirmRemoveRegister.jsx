import React from 'react'
import { CheckCircle2, AlertTriangle } from "lucide-react";

const ConfirmRemoveRegister = ({onConfirmCancel, setShowConfirmModal}) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">

            {/* Lớp phủ mờ (Overlay) - click ra ngoài để đóng */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
                onClick={() => setShowConfirmModal(false)}
            ></div>

            {/* Hộp thoại Modal */}
            <div className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg">

                <div className="bg-white px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                    <div className="sm:flex sm:items-start">
                        {/* Icon cảnh báo */}
                        <div className="mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                            <AlertTriangle className="h-6 w-6 text-red-600" aria-hidden="true" />
                        </div>

                        {/* Nội dung text */}
                        <div className="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                            <h3 className="text-lg font-semibold leading-6 text-gray-900">
                                Huỷ đăng ký sự kiện?
                            </h3>
                            <div className="mt-2">
                                <p className="text-sm text-gray-500">
                                    Bạn có chắc chắn muốn huỷ đăng ký tham gia sự kiện này không? Hành động này có thể sẽ mất chỗ của bạn.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Các nút hành động (Footer) */}
                <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6 gap-2">
                    <button
                        type="button"
                        className="btn border-none bg-red-600 hover:bg-red-500 text-white w-full sm:w-auto"
                        onClick={onConfirmCancel}
                    >
                        Xác nhận huỷ
                    </button>
                    <button
                        type="button"
                        className="btn border-none bg-white text-gray-900 hover:bg-gray-100 w-full sm:w-auto mt-3 sm:mt-0"
                        onClick={() => setShowConfirmModal(false)}
                    >
                        Không, giữ lại
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ConfirmRemoveRegister
