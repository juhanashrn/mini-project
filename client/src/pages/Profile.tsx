import { Layout } from "@/components/Layout";
import { useState, useEffect } from "react";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { useUpdateProfile } from "@/hooks/use-profile";
import { useLocation } from "wouter";
import { LogOut, Loader2, Upload, Minus, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  readOnly = false,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  type?: string;
  placeholder?: string;
  readOnly?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-500">{label}</label>
      <input
        type={type}
        value={value}
        readOnly={readOnly}
        placeholder={placeholder || label}
        onChange={(e) => onChange?.(e.target.value)}
        data-testid={`input-profile-${label.toLowerCase().replace(/\s+/g, "-")}`}
        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#EB7575]/15 focus:border-[#EB7575]/40 placeholder:text-gray-300 disabled:opacity-60"
      />
    </div>
  );
}

export default function Profile() {
  const { data: user } = useAuth();
  const updateProfile = useUpdateProfile();
  const logout = useLogout();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [weeks, setWeeks] = useState(22);
  const [days, setDays] = useState(5);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    phone: "",
    emergencyContact: "",
    dob: "",
    weight: "",
    height: "",
    gender: "",
    address: "",
    previousHistory: "",
  });

  useEffect(() => {
    if (user) {
      setFormData((p) => ({
        ...p,
        name: user.name || "",
        email: user.email || "",
        age: user.age ? String(user.age) : "",
        phone: user.phone || "",
        emergencyContact: user.emergencyContact || "",
      }));
    }
  }, [user]);

  const handleSave = () => {
    updateProfile.mutate(
      {
        name: formData.name,
        email: formData.email,
        age: formData.age ? parseInt(formData.age) : undefined,
        phone: formData.phone,
        emergencyContact: formData.emergencyContact,
      },
      {
        onSuccess: () => {
          toast({ title: "Profile saved successfully" });
          setIsEditing(false);
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Update failed", description: err.message });
        },
      }
    );
  };

  const handleLogout = () => {
    logout();
    setLocation("/auth");
  };

  const set = (key: keyof typeof formData) => (v: string) =>
    setFormData((p) => ({ ...p, [key]: v }));

  return (
    <Layout>
      <div className="px-5 pt-6 pb-6 flex flex-col min-h-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <button
            onClick={handleLogout}
            data-testid="button-logout"
            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {/* Main Info Card */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
            <Field
              label="Name"
              value={formData.name}
              onChange={set("name")}
              readOnly={!isEditing}
            />

            <div className="grid grid-cols-2 gap-3">
              <Field label="DOB" value={formData.dob} onChange={set("dob")} placeholder="DD / MM / YYYY" readOnly={!isEditing} />
              <Field label="Weight" value={formData.weight} onChange={set("weight")} placeholder="Weight" readOnly={!isEditing} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Height" value={formData.height} onChange={set("height")} placeholder="Height" readOnly={!isEditing} />
              <Field label="Previous history" value={formData.previousHistory} onChange={set("previousHistory")} placeholder="Previous history" readOnly={!isEditing} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Email" value={formData.email} onChange={set("email")} type="email" readOnly={!isEditing} />
              <Field label="Phone" value={formData.phone} onChange={set("phone")} type="tel" readOnly={!isEditing} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Age" value={formData.age} onChange={set("age")} type="number" readOnly={!isEditing} />
              <Field label="Gender" value={formData.gender} onChange={set("gender")} readOnly={!isEditing} />
            </div>

            <Field label="Address" value={formData.address} onChange={set("address")} readOnly={!isEditing} />

            <Field label="Emergency Contact" value={formData.emergencyContact} onChange={set("emergencyContact")} readOnly={!isEditing} />
          </div>

          {/* Pregnancy Week Counter */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="grid grid-cols-2 gap-6">
              <div className="flex flex-col items-center gap-3">
                <p className="text-xs font-medium text-gray-500 self-start">Weeks</p>
                <div className="bg-gray-50 border border-gray-200 rounded-2xl w-full flex items-center justify-center py-4">
                  <span className="text-5xl font-black text-gray-900">{String(weeks).padStart(2, "0")}</span>
                </div>
                <div className="flex gap-3">
                  <button
                    data-testid="button-weeks-minus"
                    onClick={() => setWeeks((w) => Math.max(0, w - 1))}
                    className="w-9 h-9 rounded-full bg-red-100 text-red-500 flex items-center justify-center font-bold text-lg"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    data-testid="button-weeks-plus"
                    onClick={() => setWeeks((w) => Math.min(42, w + 1))}
                    className="w-9 h-9 rounded-full bg-red-100 text-red-500 flex items-center justify-center font-bold text-lg"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3">
                <p className="text-xs font-medium text-gray-500 self-start">Days</p>
                <div className="bg-gray-50 border border-gray-200 rounded-2xl w-full flex items-center justify-center py-4">
                  <span className="text-5xl font-black text-gray-900">{String(days).padStart(2, "0")}</span>
                </div>
                <div className="flex gap-3">
                  <button
                    data-testid="button-days-minus"
                    onClick={() => setDays((d) => Math.max(0, d - 1))}
                    className="w-9 h-9 rounded-full bg-red-100 text-red-500 flex items-center justify-center font-bold text-lg"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    data-testid="button-days-plus"
                    onClick={() => setDays((d) => Math.min(6, d + 1))}
                    className="w-9 h-9 rounded-full bg-red-100 text-red-500 flex items-center justify-center font-bold text-lg"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Reports Upload */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-3">
            <p className="text-xs font-medium text-gray-500">Reports</p>
            {[0, 1].map((i) => (
              <label
                key={i}
                data-testid={`upload-report-${i}`}
                className="flex items-center justify-between px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl cursor-pointer hover:bg-gray-100 transition-colors"
              >
                <span className="text-sm text-gray-400">Upload Here as JPG/PNG/PDF</span>
                <Upload className="w-4 h-4 text-gray-400" />
                <input type="file" accept=".jpg,.jpeg,.png,.pdf" className="sr-only" />
              </label>
            ))}
          </div>

          {/* Save / Edit Buttons */}
          <div className="grid grid-cols-2 gap-3 pb-4">
            <button
              data-testid="button-profile-save"
              onClick={handleSave}
              disabled={updateProfile.isPending}
              className="flex items-center justify-center gap-2 bg-pink-200 text-gray-800 py-3.5 rounded-full font-semibold text-sm hover:bg-pink-300 transition-colors active:scale-[0.98]"
            >
              {updateProfile.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>🔖 Save</>
              )}
            </button>
            <button
              data-testid="button-profile-edit"
              onClick={() => setIsEditing((e) => !e)}
              className="flex items-center justify-center gap-2 bg-pink-200 text-gray-800 py-3.5 rounded-full font-semibold text-sm hover:bg-pink-300 transition-colors active:scale-[0.98]"
            >
              ✏️ {isEditing ? "Done" : "Edit"}
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
