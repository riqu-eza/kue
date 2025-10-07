"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheckIcon,
  DocumentTextIcon,
  CameraIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon
} from "@heroicons/react/24/outline";

type KYCData = {
  status: 'pending' | 'verified' | 'rejected';
  idFront?: string;
  idBack?: string;
  selfie?: string;
  rejectionReason?: string;
  submittedAt?: string;
  verifiedAt?: string;
};

type UserLimits = {
  daily: number;
  monthly: number;
  dailyUsed: number;
  monthlyUsed: number;
};

export default function KYCPage() {
  const [kyc, setKyc] = useState<KYCData | null>(null);
  const [limits, setLimits] = useState<UserLimits | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    idFront: null as File | null,
    idBack: null as File | null,
    selfie: null as File | null,
  });

  useEffect(() => {
    fetchKYCData();
    fetchLimits();
  }, []);

  const fetchKYCData = async () => {
    try {
      const res = await fetch("/api/user/kyc");
      const data = await res.json();
      setKyc(data);
    } catch (error) {
      console.error("Failed to fetch KYC data:", error);
    }
  };

  const fetchLimits = async () => {
    try {
      const res = await fetch("/api/user/limits");
      const data = await res.json();
      setLimits(data);
    } catch (error) {
      console.error("Failed to fetch limits:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (field: string, file: File | null) => {
    setFormData(prev => ({ ...prev, [field]: file }));
  };

  const uploadFile = async (file: File, field: string): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('field', field);

    const res = await fetch("/api/upload/kyc", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error("Upload failed");
    }

    const data = await res.json();
    return data.url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.idFront || !formData.idBack || !formData.selfie) {
      alert("Please upload all required documents");
      return;
    }

    setUploading("submitting");
    try {
      // Upload files
      const [idFrontUrl, idBackUrl, selfieUrl] = await Promise.all([
        uploadFile(formData.idFront, 'idFront'),
        uploadFile(formData.idBack, 'idBack'),
        uploadFile(formData.selfie, 'selfie'),
      ]);

      // Submit KYC application
      const res = await fetch("/api/user/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idFront: idFrontUrl,
          idBack: idBackUrl,
          selfie: selfieUrl,
        }),
      });

      if (res.ok) {
        await fetchKYCData();
        alert("KYC application submitted successfully!");
      } else {
        throw new Error("Submission failed");
      }
    } catch {
      alert("KYC submission failed. Please try again.");
    } finally {
      setUploading(null);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'verified':
        return {
          icon: CheckCircleIcon,
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          text: 'Verified',
          description: 'Your identity has been verified successfully.'
        };
      case 'pending':
        return {
          icon: ClockIcon,
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          text: 'Under Review',
          description: 'Your documents are being reviewed. This usually takes 1-2 business days.'
        };
      case 'rejected':
        return {
          icon: XCircleIcon,
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          text: 'Rejected',
          description: 'Your application was rejected. Please check the reason and resubmit.'
        };
      default:
        return {
          icon: DocumentTextIcon,
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          text: 'Not Submitted',
          description: 'Complete KYC verification to unlock higher limits.'
        };
    }
  };

  const statusConfig = kyc ? getStatusConfig(kyc.status) : getStatusConfig('');

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 flex items-center gap-3">
            <ShieldCheckIcon className="w-8 h-8 text-green-600" />
            KYC Verification
          </h1>
          <p className="text-gray-600 mt-2">
            Verify your identity to increase your exchange limits and access all platform features
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${statusConfig.bgColor} rounded-lg flex items-center justify-center`}>
                  <statusConfig.icon className={`w-6 h-6 ${statusConfig.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Verification Status</h3>
                  <p className={`text-sm font-medium ${statusConfig.color}`}>{statusConfig.text}</p>
                  <p className="text-gray-600 text-sm mt-1">{statusConfig.description}</p>
                  
                  {kyc?.rejectionReason && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-red-800 text-sm">
                        <strong>Reason: </strong>{kyc.rejectionReason}
                      </p>
                    </div>
                  )}

                  {kyc?.submittedAt && (
                    <p className="text-gray-500 text-xs mt-2">
                      Submitted: {new Date(kyc.submittedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* KYC Form */}
            {(!kyc || kyc.status === 'rejected') && (
              <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Submit Verification Documents</h3>

                {/* ID Front */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    National ID Front *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <DocumentTextIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-2">
                      Upload a clear photo of the front side of your National ID
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange('idFront', e.target.files?.[0] || null)}
                      className="hidden"
                      id="idFront"
                      required
                    />
                    <label
                      htmlFor="idFront"
                      className="inline-block bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                    >
                      Choose File
                    </label>
                    {formData.idFront && (
                      <p className="text-sm text-green-600 mt-2">
                        Selected: {formData.idFront.name}
                      </p>
                    )}
                  </div>
                </div>

                {/* ID Back */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    National ID Back *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <DocumentTextIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-2">
                      Upload a clear photo of the back side of your National ID
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange('idBack', e.target.files?.[0] || null)}
                      className="hidden"
                      id="idBack"
                      required
                    />
                    <label
                      htmlFor="idBack"
                      className="inline-block bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                    >
                      Choose File
                    </label>
                    {formData.idBack && (
                      <p className="text-sm text-green-600 mt-2">
                        Selected: {formData.idBack.name}
                      </p>
                    )}
                  </div>
                </div>

                {/* Selfie */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Selfie with ID *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                    <CameraIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-2">
                      Upload a selfie holding your National ID
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange('selfie', e.target.files?.[0] || null)}
                      className="hidden"
                      id="selfie"
                      required
                    />
                    <label
                      htmlFor="selfie"
                      className="inline-block bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                    >
                      Choose File
                    </label>
                    {formData.selfie && (
                      <p className="text-sm text-green-600 mt-2">
                        Selected: {formData.selfie.name}
                      </p>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={uploading !== null}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg transition-colors font-semibold"
                >
                  {uploading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Submitting...
                    </div>
                  ) : (
                    "Submit for Verification"
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Limits Sidebar */}
          <div className="space-y-6">
            {/* Current Limits */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Current Limits</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Daily Limit</span>
                    <span className="font-medium">
                      KSh {limits?.dailyUsed?.toLocaleString()} / {limits?.daily?.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(((limits?.dailyUsed || 0) / (limits?.daily || 1)) * 100, 100)}%`
                      }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Monthly Limit</span>
                    <span className="font-medium">
                      KSh {limits?.monthlyUsed?.toLocaleString()} / {limits?.monthly?.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(((limits?.monthlyUsed || 0) / (limits?.monthly || 1)) * 100, 100)}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Limits */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <h3 className="font-semibold text-green-900 mb-2">Verified Limits</h3>
              <ul className="text-green-800 text-sm space-y-2">
                <li>• Daily: KSh 500,000</li>
                <li>• Monthly: KSh 5,000,000</li>
                <li>• Faster processing</li>
                <li>• Priority support</li>
              </ul>
            </div>

            {/* Requirements */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <h3 className="font-semibold text-blue-900 mb-2">Requirements</h3>
              <ul className="text-blue-800 text-sm space-y-2">
                <li>• Valid National ID</li>
                <li>• Clear photos of both sides</li>
                <li>• Selfie with ID visible</li>
                <li>• Good lighting and clarity</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}