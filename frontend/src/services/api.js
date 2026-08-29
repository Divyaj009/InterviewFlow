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
  return api.post("/schedule/auto-schedule-drive", {
    driveId,
  });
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
    api.post(
      "/schedule/student-withdrawal",
      { studentId }
    );

export const panelUnavailable =
  (driveId, panelNumber) =>
    api.post(
      "/schedule/panel-unavailable",
      {
        driveId,
        panelNumber,
      }
    );

export const roomUnavailable =
  (
    roomId,
    fromTime,
    toTime
  ) =>
    api.post(
      "/schedule/room-unavailable",
      {
        roomId,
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