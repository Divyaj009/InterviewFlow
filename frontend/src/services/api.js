import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getStudents = () => {
  return api.get("/students");
};

export const createStudent = (studentData) => {
  return api.post("/students", studentData);
};

export const getCompanies = () => {
  return api.get("/companies");
};

export const getDrives = () => {
  return api.get("/drives");
};

export const getSlots = () => {
  return api.get("/slots");
};

export const getShortlisted = (driveId) => {
  return api.post("/shortlist", {
    driveId,
  });
};

export const autoScheduleDrive = (driveId) => {
  return api.post(
    `/slots/auto-schedule-drive/${driveId}`
  );
};

export const recordInterviewDelay = (slotId, actualEndTime) => {
  return api.patch(`/slots/${slotId}/delay`, {
    actualEndTime,
  });
};

export const recordDelay = (slotId, actualEndTime) => {
  return api.patch(`/slots/${slotId}/delay`, {
    actualEndTime,
  });
};

export const studentWithdrawal =
  (studentId) =>
    api.patch(
      `/slots/student/${studentId}/withdraw`
    );

export const panelUnavailable =
  (driveId, panelNumber) =>
    api.patch(
      `/slots/drive/${driveId}/panel/${panelNumber}/dropout`
    );

export const roomUnavailable =
  (
    roomId,
    fromTime,
    toTime
  ) =>
    api.patch(
      `/slots/room/${roomId}/unavailable`,
      {
        fromTime,
        toTime,
      }
    );

export const delayInterview =
  (
    slotId,
    newStartTime,
    newEndTime
  ) =>
    api.post(
      "/schedule/delay",
      {
        slotId,
        newStartTime,
        newEndTime,
      }
    );

export default api;