"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, RotateCcw, CheckCircle2 } from "lucide-react";

interface FamilyMember {
  id: number;
  name: string;
  occupation: string;
  annualIncome: string;
}

export default function AayPramanPatraPage() {
  const [serviceType, setServiceType] = useState<"gramin" | "nagariya" | "">("gramin");
  const [applicantName, setApplicantName] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [houseNo, setHouseNo] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [mohallaPost, setMohallaPost] = useState("");
  const [janpad, setJanpad] = useState("");
  const [tehsil, setTehsil] = useState("");
  const [villageName, setVillageName] = useState("");
  const [permanentAddress1, setPermanentAddress1] = useState("");
  const [permanentAddress2, setPermanentAddress2] = useState("");
  const [occupation, setOccupation] = useState("");

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([
    { id: 1, name: "", occupation: "", annualIncome: "" },
    { id: 2, name: "", occupation: "", annualIncome: "" },
    { id: 3, name: "", occupation: "", annualIncome: "" },
    { id: 4, name: "", occupation: "", annualIncome: "" },
    { id: 5, name: "", occupation: "", annualIncome: "" },
  ]);

  const [unskilledIncome, setUnskilledIncome] = useState("");
  const [skilledIncome, setSkilledIncome] = useState("");
  const [agriVillage, setAgriVillage] = useState("");
  const [agriArea, setAgriArea] = useState("");
  const [agriIncome, setAgriIncome] = useState("");

  const [pensionIncome, setPensionIncome] = useState("");
  const [serviceIncome, setServiceIncome] = useState("");
  const [businessIncome, setBusinessIncome] = useState("");
  const [otherIncome, setOtherIncome] = useState("");
  const [totalFamilyIncome, setTotalFamilyIncome] = useState("");
  const [purpose, setPurpose] = useState("");

  const updateFamilyMember = (index: number, field: keyof FamilyMember, value: string) => {
    setFamilyMembers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleFillSample = () => {
    setServiceType("gramin");
    setApplicantName("रमेश कुमार शर्मा");
    setGuardianName("श्री रामलाल शर्मा");
    setMotherName("श्रीमती कमला देवी");
    setHouseNo("45-B");
    setMobileNo("9829012345");
    setMohallaPost("पोस्ट-बस्सी");
    setJanpad("जयपुर");
    setTehsil("बस्सी");
    setVillageName("रामपुरा");
    setPermanentAddress1("मकान नं. 45-B, मुख्य बाजार, ग्राम रामपुरा");
    setPermanentAddress2("तहसील बस्सी, जिला जयपुर (राजस्थान) - 303301");
    setOccupation("खेती एवं मजदूरी");

    setFamilyMembers([
      { id: 1, name: "रमेश कुमार शर्मा", occupation: "खेती", annualIncome: "35,000" },
      { id: 2, name: "श्रीमती सुनीता देवी", occupation: "गृहिणी", annualIncome: "0" },
      { id: 3, name: "अमित शर्मा", occupation: "छात्र", annualIncome: "0" },
      { id: 4, name: "", occupation: "", annualIncome: "" },
      { id: 5, name: "", occupation: "", annualIncome: "" },
    ]);

    setUnskilledIncome("25,000");
    setSkilledIncome("");
    setAgriVillage("रामपुरा");
    setAgriArea("1.5");
    setAgriIncome("35,000");
    setPensionIncome("");
    setServiceIncome("");
    setBusinessIncome("");
    setOtherIncome("");
    setTotalFamilyIncome("60,000");
    setPurpose("छात्रवृत्ति एवं सरकारी योजना हेतु");
  };

  const handleClear = () => {
    setServiceType("");
    setApplicantName("");
    setGuardianName("");
    setMotherName("");
    setHouseNo("");
    setMobileNo("");
    setMohallaPost("");
    setJanpad("");
    setTehsil("");
    setVillageName("");
    setPermanentAddress1("");
    setPermanentAddress2("");
    setOccupation("");
    setFamilyMembers([
      { id: 1, name: "", occupation: "", annualIncome: "" },
      { id: 2, name: "", occupation: "", annualIncome: "" },
      { id: 3, name: "", occupation: "", annualIncome: "" },
      { id: 4, name: "", occupation: "", annualIncome: "" },
      { id: 5, name: "", occupation: "", annualIncome: "" },
    ]);
    setUnskilledIncome("");
    setSkilledIncome("");
    setAgriVillage("");
    setAgriArea("");
    setAgriIncome("");
    setPensionIncome("");
    setServiceIncome("");
    setBusinessIncome("");
    setOtherIncome("");
    setTotalFamilyIncome("");
    setPurpose("");
  };

  return (
    <div className="min-h-screen py-4 px-2 sm:px-4 bg-[#f3f4f6]">
      {/* Top Action Toolbar (Hidden during print) */}
      <div className="no-print max-w-[800px] mx-auto mb-6 p-4 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/operator/forms"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950 transition"
        >
          <ArrowLeft size={16} /> फ़ॉर्म्स लाइब्रेरी
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={handleFillSample}
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 transition"
          >
            <CheckCircle2 size={14} /> नमूना डेटा (Sample)
          </button>
          <button
            onClick={handleClear}
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100 transition"
          >
            <RotateCcw size={14} /> साफ़ करें
          </button>
          <button
            onClick={handlePrint}
            type="button"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 shadow transition"
          >
            <Printer size={15} /> प्रिंट करें (Print)
          </button>
        </div>
      </div>

      {/* Printable Form Sheet Container */}
      <div className="form-print-wrapper max-w-[800px] mx-auto space-y-8">
        {/* ==================== PAGE 1 ==================== */}
        <div className="print-page bg-white text-black p-[28px] sm:p-[36px] shadow-md border border-gray-300 relative font-['Arial_Unicode_MS',_sans-serif] text-[13px] leading-[1.6]">
          {/* Outer Border matching reference PDF (Page 1) */}
          <div className="border border-black p-[14px] min-h-[690pt] flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="text-center mb-5">
                <h1 className="text-[15px] font-bold underline inline-block tracking-wide">
                  आय प्रमाण-पत्र हेतु आवेदन-पत्र
                </h1>
              </div>

              {/* 1. Service Type */}
              <div className="flex items-center gap-2 mb-3">
                <span className="font-medium whitespace-nowrap">1. सेवा का प्रकार (विकल्प टिक करे)</span>
                <div className="flex items-center gap-6 ml-6">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={serviceType === "gramin"}
                      onChange={() => setServiceType(serviceType === "gramin" ? "" : "gramin")}
                      className="w-3.5 h-3.5 border border-black rounded-none accent-black cursor-pointer"
                    />
                    <span>1) ग्रामीण</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={serviceType === "nagariya"}
                      onChange={() => setServiceType(serviceType === "nagariya" ? "" : "nagariya")}
                      className="w-3.5 h-3.5 border border-black rounded-none accent-black cursor-pointer"
                    />
                    <span>2) नगरीय</span>
                  </label>
                </div>
              </div>

              {/* 2. Applicant Name */}
              <div className="flex items-baseline mb-3">
                <span className="whitespace-nowrap mr-2">2. प्रार्थी का नाम</span>
                <div className="flex-1 border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* 3. Guardian Name */}
              <div className="flex items-baseline mb-3">
                <span className="whitespace-nowrap mr-2">3. पिता/पति/संरक्षक का नाम</span>
                <div className="flex-1 border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* 4. Mother Name */}
              <div className="flex items-baseline mb-3">
                <span className="whitespace-nowrap mr-2">4. माता का नाम</span>
                <div className="flex-1 border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* 5. Current Address */}
              <div className="mb-2">
                <div className="mb-2">
                  <span>5. वर्तमान पता</span>{" "}
                  <span className="font-bold text-[12px]">(मकान नम्बर,मौहल्ला/पोस्ट,ग्राम मे एक पद अनिवार्य है)</span>
                </div>
                <div className="space-y-2.5 pl-2">
                  {/* (क) House No & Mobile No */}
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="whitespace-nowrap">(क) मकान नम्बर</span>
                    <div className="flex-1 min-w-[120px] border-b border-dotted border-black pb-0.5">
                      <input
                        type="text"
                        value={houseNo}
                        onChange={(e) => setHouseNo(e.target.value)}
                        className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                      />
                    </div>
                    <span className="whitespace-nowrap ml-2">मोबाईल नम्बर</span>
                    <div className="flex-1 min-w-[140px] border-b border-dotted border-black pb-0.5">
                      <input
                        type="text"
                        value={mobileNo}
                        onChange={(e) => setMobileNo(e.target.value)}
                        className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                      />
                    </div>
                  </div>

                  {/* (ख) Mohalla/Post */}
                  <div className="flex items-baseline">
                    <span className="whitespace-nowrap mr-2">(ख) मौहल्ला/पोस्ट</span>
                    <div className="flex-1 border-b border-dotted border-black pb-0.5">
                      <input
                        type="text"
                        value={mohallaPost}
                        onChange={(e) => setMohallaPost(e.target.value)}
                        className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                      />
                    </div>
                  </div>

                  {/* (ग) Janpad & (घ) Tehsil */}
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="whitespace-nowrap">(ग) जनपद</span>
                    <div className="flex-1 min-w-[120px] border-b border-dotted border-black pb-0.5">
                      <input
                        type="text"
                        value={janpad}
                        onChange={(e) => setJanpad(e.target.value)}
                        className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                      />
                    </div>
                    <span className="whitespace-nowrap ml-2">(घ) तहसील</span>
                    <div className="flex-1 min-w-[140px] border-b border-dotted border-black pb-0.5">
                      <input
                        type="text"
                        value={tehsil}
                        onChange={(e) => setTehsil(e.target.value)}
                        className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                      />
                    </div>
                  </div>

                  {/* (ड़) Village Name */}
                  <div className="flex items-baseline">
                    <span className="whitespace-nowrap mr-2">(ड़) ग्राम का नाम (हिंदी में)</span>
                    <div className="w-[240px] border-b border-dotted border-black pb-0.5">
                      <input
                        type="text"
                        value={villageName}
                        onChange={(e) => setVillageName(e.target.value)}
                        className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 6. Permanent Address (2 lines) */}
              <div className="mb-3 space-y-1.5">
                <div className="flex items-baseline">
                  <span className="whitespace-nowrap mr-2">6. स्थाई पता</span>
                  <div className="flex-1 border-b border-dotted border-black pb-0.5">
                    <input
                      type="text"
                      value={permanentAddress1}
                      onChange={(e) => setPermanentAddress1(e.target.value)}
                      className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                    />
                  </div>
                </div>
                <div className="border-b border-dotted border-black pb-0.5 ml-14">
                  <input
                    type="text"
                    value={permanentAddress2}
                    onChange={(e) => setPermanentAddress2(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* 7. Occupation */}
              <div className="flex items-baseline mb-4">
                <span className="whitespace-nowrap mr-2">7. व्यवसाय</span>
                <div className="flex-1 border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* 8. Family Details Table */}
              <div className="mb-4">
                <div className="mb-1.5">8. परिवार का विवरण :-</div>
                <div className="w-full overflow-x-auto">
                  <table className="w-full border-collapse border border-black text-center text-[12px]">
                    <thead>
                      <tr className="border-b border-black">
                        <th className="border-r border-black p-1.5 w-[42px] font-normal">क्र.</th>
                        <th className="border-r border-black p-1.5 font-normal w-[38%]">परिवार के सदस्य का नाम</th>
                        <th className="border-r border-black p-1.5 font-normal w-[30%]">व्यवसाय</th>
                        <th className="p-1.5 font-normal w-[28%]">व्यवसाय से आय (वार्षिक)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {familyMembers.map((member, idx) => (
                        <tr key={member.id} className="border-b border-black last:border-b-0 h-[26px]">
                          <td className="border-r border-black p-1">{member.id}</td>
                          <td className="border-r border-black p-0 text-left">
                            <input
                              type="text"
                              value={member.name}
                              onChange={(e) => updateFamilyMember(idx, "name", e.target.value)}
                              className="w-full h-full px-2 py-1 bg-transparent outline-none text-[12px] text-black"
                            />
                          </td>
                          <td className="border-r border-black p-0 text-left">
                            <input
                              type="text"
                              value={member.occupation}
                              onChange={(e) => updateFamilyMember(idx, "occupation", e.target.value)}
                              className="w-full h-full px-2 py-1 bg-transparent outline-none text-[12px] text-black"
                            />
                          </td>
                          <td className="p-0 text-right">
                            <input
                              type="text"
                              value={member.annualIncome}
                              onChange={(e) => updateFamilyMember(idx, "annualIncome", e.target.value)}
                              className="w-full h-full px-2 py-1 bg-transparent outline-none text-[12px] text-right text-black"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 9. Income Criteria (Categories) */}
              <div className="space-y-2.5">
                <div>9. आय निर्धारण हेतु आवेदक की श्रेणियाँ (कम से कम एक श्रेणी का विवरण देना अनिवार्य है)</div>

                {/* 9.1 Unskilled */}
                <div className="flex items-baseline pl-2">
                  <span className="whitespace-nowrap mr-2">9.1 अकुशल भूमिहीन मजदूर / खेतिहर मजदूर से आय रु.</span>
                  <div className="flex-1 border-b border-dotted border-black pb-0.5">
                    <input
                      type="text"
                      value={unskilledIncome}
                      onChange={(e) => setUnskilledIncome(e.target.value)}
                      className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                    />
                  </div>
                </div>

                {/* 9.2 Skilled */}
                <div className="flex items-baseline pl-2">
                  <span className="whitespace-nowrap mr-2">9.2 कुशल मजदूर/ कुशल खेतिहर मजदूर से आय रु.</span>
                  <div className="flex-1 border-b border-dotted border-black pb-0.5">
                    <input
                      type="text"
                      value={skilledIncome}
                      onChange={(e) => setSkilledIncome(e.target.value)}
                      className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                    />
                  </div>
                </div>

                {/* 9.3 Agricultural land */}
                <div className="flex flex-wrap items-baseline gap-2 pl-2">
                  <span className="whitespace-nowrap">9.3 कृषि भूमि का विवरण : ग्राम</span>
                  <div className="flex-1 min-w-[100px] border-b border-dotted border-black pb-0.5">
                    <input
                      type="text"
                      value={agriVillage}
                      onChange={(e) => setAgriVillage(e.target.value)}
                      className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                    />
                  </div>
                  <span className="whitespace-nowrap ml-1">क्षेत्रफल(हेo) में</span>
                  <div className="w-[90px] border-b border-dotted border-black pb-0.5">
                    <input
                      type="text"
                      value={agriArea}
                      onChange={(e) => setAgriArea(e.target.value)}
                      className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                    />
                  </div>
                  <span className="whitespace-nowrap ml-1">आय रु.</span>
                  <div className="w-[100px] border-b border-dotted border-black pb-0.5">
                    <input
                      type="text"
                      value={agriIncome}
                      onChange={(e) => setAgriIncome(e.target.value)}
                      className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== PAGE 2 ==================== */}
        <div className="print-page bg-white text-black p-[28px] sm:p-[36px] shadow-md border border-gray-300 relative font-['Arial_Unicode_MS',_sans-serif] text-[13px] leading-[1.6]">
          {/* Outer Border matching reference PDF (Page 2) */}
          <div className="border border-black p-[14px] min-h-[520pt] flex flex-col justify-start">
            <div className="space-y-3">
              {/* 9.4 Pension */}
              <div className="flex items-baseline">
                <span className="whitespace-nowrap mr-2">9.4 पेंशन से आय रु.</span>
                <div className="w-[260px] border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={pensionIncome}
                    onChange={(e) => setPensionIncome(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* 9.5 Service / Employment */}
              <div className="flex items-baseline">
                <span className="whitespace-nowrap mr-2">
                  9.5 सेवायोजन से आय रु (वेतन पर्ची / प्रमाण पत्र संलग्न करना अनिवार्य है)
                </span>
                <div className="flex-1 border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={serviceIncome}
                    onChange={(e) => setServiceIncome(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* 9.6 Private business (2 lines description) */}
              <div className="space-y-1">
                <div className="leading-relaxed">
                  9.6 निजी व्यवसाय से आय रु. (दुकान का वार्षिक किराया मूल्य , व्यापार कर विभाग में दाखिल विवरणी की कुल
                  धनराशि एवं वार्षिक
                </div>
                <div className="flex items-baseline pl-4">
                  <span className="whitespace-nowrap mr-2">
                    आयकर विवरणी की रसीद संलग्न करना अनिवार्य है)
                  </span>
                  <div className="flex-1 border-b border-dotted border-black pb-0.5">
                    <input
                      type="text"
                      value={businessIncome}
                      onChange={(e) => setBusinessIncome(e.target.value)}
                      className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                    />
                  </div>
                </div>
              </div>

              {/* 9.7 Other sources */}
              <div className="flex items-baseline">
                <span className="whitespace-nowrap mr-2">9.7 अन्य स्रोतों आय रु.</span>
                <div className="w-[260px] border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={otherIncome}
                    onChange={(e) => setOtherIncome(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* 10. Total Family Income */}
              <div className="flex items-baseline pt-1">
                <span className="whitespace-nowrap mr-2 font-medium">10. परिवार की कुल वार्षिक आय रु.</span>
                <div className="w-[260px] border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={totalFamilyIncome}
                    onChange={(e) => setTotalFamilyIncome(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-bold text-black"
                  />
                </div>
              </div>

              {/* 11. Purpose */}
              <div className="flex items-baseline">
                <span className="whitespace-nowrap mr-2">11. प्रमाण पत्र बनवाने का कारण</span>
                <div className="flex-1 border-b border-dotted border-black pb-0.5">
                  <input
                    type="text"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-transparent outline-none text-[13px] px-1 font-medium text-black"
                  />
                </div>
              </div>

              {/* Guidelines / Criteria Box */}
              <div className="border border-black p-2.5 mt-5 text-[11px] leading-[1.55] space-y-2">
                <p className="text-justify">
                  * परिवार की आय का आगणन करने हेतु परिवार में पति-पत्नी,अवयस्क एवं अविवाहित वयस्क संताने तथा आश्रित माता
                  पिता को सम्मिलित किया जायेगा इसमें आश्रित का तात्पर्य जिनकी स्वयं की कोई आय न हो और जो परिवार के साथ
                  रहते हो । आय का आगणन करने के लिए परिवार की समस्त आय को संज्ञान में लिया जायेगा । परिवार के मुखिया की
                  आय एवं परिवार के अन्य सदस्यों की आय के आधार पर आय प्रमाणपत्र को निर्गत किया जायेगा परन्तु परिवार में कोई
                  विधवा अथवा परित्यक्ता महिला होने की दशा में उसकी आय में सम्मिलित नहीं किया जायेगा |
                </p>
                <p>
                  * कुशल मजदुर : (लोहार ,बढ़ई , राजगीर ,शिल्पकार ,फिरिवाले ,खोमचे वाले ,पान की गुमटी वाले तथा अन्य छोटे
                  व्यवसायी)
                </p>
                <p>
                  * निजी व्यवसाय : (डॉक्टर ,वकील ,आर्किटेक्ट, चार्टेड एकाउन्टेंट , माध्यम एव बड़े व्यवसायी)
                </p>
              </div>

              {/* Required Documents Section */}
              <div className="mt-6 pt-1 space-y-2.5">
                <h3 className="font-bold text-[13px]">आवश्यक दस्तावेज –</h3>
                <ol className="space-y-1.5 pl-2 text-[12.5px]">
                  <li>1. आवेदक का फोटो</li>
                  <li>2. स्वप्रमाणित घोषणा पत्र</li>
                  <li>3. राशन कार्ड की छाया प्रति अथवा बिजली का बिल</li>
                  <li>4. वेतन भोगी होने की दशा में वेतन पर्ची</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Print Styles */}
      <style jsx global>{`
        @media print {
          /* Page setup for Letter format (612pt x 792pt) */
          @page {
            size: letter portrait;
            margin: 0mm;
          }
          html,
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* Hide all application chrome, navigation, headers and buttons */
          .no-print,
          aside,
          header,
          nav,
          footer {
            display: none !important;
          }
          .form-print-wrapper {
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            space-y: 0 !important;
          }
          .print-page {
            width: 100% !important;
            max-width: 100% !important;
            min-height: 100vh !important;
            margin: 0 !important;
            padding: 30pt 35pt !important;
            box-shadow: none !important;
            border: none !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          /* Ensure inputs print cleanly without box borders, showing text cleanly */
          input[type="text"] {
            border: none !important;
            background: transparent !important;
            color: #000000 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}
