"use client";

import { useState } from "react";
import locations from "@/data/bangladesh-locations.json";

export function LocationFields() {
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaId, setUpazilaId] = useState("");

  const divisions = [...locations.data].sort(
    (a, b) => a.name.en.localeCompare(b.name.en)
  );

  const selectedDivision = divisions.find(
    (division) => division.id === divisionId
  );

  const districts = [...(selectedDivision?.district ?? [])].sort(
    (a, b) => a.name.en.localeCompare(b.name.en)
  );

  const selectedDistrict = districts.find(
    (district) => district.id === districtId
  );

  const upazilas = [...(selectedDistrict?.upazila ?? [])].sort(
    (a, b) => a.name.en.localeCompare(b.name.en)
  );

  return (
    <>
      <div className="auth-field">
        <label htmlFor="register-division">Division *</label>

        <select
          id="register-division"
          name="division"
          value={divisionId}
          onChange={(event) => {
            setDivisionId(event.target.value);
            setDistrictId("");
            setUpazilaId("");
          }}
          required
        >
          <option value="">Select division</option>

          {divisions.map((division) => (
            <option key={division.id} value={division.id}>
              {division.name.en}
            </option>
          ))}
        </select>
      </div>

      <div className="auth-field">
        <label htmlFor="register-district">District *</label>

        <select
          id="register-district"
          name="district"
          value={districtId}
          disabled={!divisionId}
          onChange={(event) => {
            setDistrictId(event.target.value);
            setUpazilaId("");
          }}
          required
        >
          <option value="">Select district</option>

          {districts.map((district) => (
            <option key={district.id} value={district.id}>
              {district.name.en}
            </option>
          ))}
        </select>
      </div>

      <div className="auth-field">
        <label htmlFor="register-upazila">Upazila *</label>

        <select
          id="register-upazila"
          name="upazila"
          value={upazilaId}
          disabled={!districtId}
          onChange={(event) => setUpazilaId(event.target.value)}
          required
        >
          <option value="">Select upazila</option>

          {upazilas.map((upazila) => (
            <option key={upazila.id} value={upazila.id}>
              {upazila.name.en}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
