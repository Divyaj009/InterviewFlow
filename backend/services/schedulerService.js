const InterviewSlot = require("../models/InterviewSlot");
const InterviewDrive = require("../models/InterviewDrive");
const Room = require("../models/Room");
const Student = require("../models/Student");
/*
|--------------------------------------------------------------------------
| TIME HELPERS
|--------------------------------------------------------------------------
*/

function parseTimeOnDate(date, timeString) {
  const result = new Date(date);

  const [hours, minutes] = timeString
    .split(":")
    .map(Number);

  result.setHours(hours, minutes, 0, 0);

  return result;
}

function addMinutes(date, minutes) {
  return new Date(
    new Date(date).getTime() +
      minutes * 60000
  );
}

function getLunchStart(date) {
  return parseTimeOnDate(date, "13:00");
}

function getLunchEnd(date) {
  return parseTimeOnDate(date, "14:00");
}

function overlapsLunchBreak(startTime, endTime) {
  const lunchStart = getLunchStart(startTime);
  const lunchEnd = getLunchEnd(startTime);

  return overlaps(
    startTime,
    endTime,
    lunchStart,
    lunchEnd
  );
}

function overlaps(
  startA,
  endA,
  startB,
  endB
) {
  return (
    new Date(startA) < new Date(endB) &&
    new Date(endA) > new Date(startB)
  );
}

function isSameDay(dateA, dateB) {
  const a = new Date(dateA);
  const b = new Date(dateB);

  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/*
|--------------------------------------------------------------------------
| MORNING / AFTERNOON
|--------------------------------------------------------------------------
|
| Morning:
| 09:00 - 12:59
|
| Afternoon:
| 13:00 onwards
|
|--------------------------------------------------------------------------
*/

function getPeriod(date) {
  const hour = new Date(date).getHours();

  return hour < 13
    ? "morning"
    : "afternoon";
}

/*
|--------------------------------------------------------------------------
| STUDENT CONFLICT
|--------------------------------------------------------------------------
*/

async function hasStudentConflict(
  studentId,
  startTime,
  endTime,
  excludeSlotId = null
) {
  const query = {
    student: studentId,

    status: {
      $in: [
        "scheduled",
        "in-progress",
        "rescheduled",
      ],
    },

    startTime: {
      $lt: new Date(endTime),
    },

    endTime: {
      $gt: new Date(startTime),
    },
  };

  if (excludeSlotId) {
    query._id = {
      $ne: excludeSlotId,
    };
  }

  return await InterviewSlot.findOne(query)
    .populate("drive")
    .populate("student");
}

async function hasRoomConflict(
  roomId,
  startTime,
  endTime
) {
  const slot =
    await InterviewSlot.findOne({
      room: roomId,

      status: {
        $in: [
          "scheduled",
          "in-progress",
          "rescheduled",
        ],
      },

      startTime: {
        $lt: endTime,
      },

      endTime: {
        $gt: startTime,
      },
    });

  return !!slot;
}

async function findAvailableRoom(
  startTime,
  endTime
) {
  const rooms = await Room.find({
    status: "available",
  });

  for (const room of rooms) {
    const conflict =
      await hasRoomConflict(
        room._id,
        startTime,
        endTime
      );

    if (!conflict) {
      return room;
    }
  }

  return null;
}

/*
|--------------------------------------------------------------------------
| GET STUDENT'S SAME-DAY INTERVIEWS
|--------------------------------------------------------------------------
*/

async function getStudentDaySlots(
  studentId,
  date
) {
  const day = new Date(date);

  const startOfDay = new Date(day);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(day);
  endOfDay.setHours(23, 59, 59, 999);

  return await InterviewSlot.find({
    student: studentId,

    status: {
      $in: [
        "scheduled",
        "in-progress",
        "rescheduled",
      ],
    },

    startTime: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
  }).sort({
    startTime: 1,
  });
}

/*
|--------------------------------------------------------------------------
| FIND AVAILABLE SLOT
|--------------------------------------------------------------------------
|
| Finds an available slot for a student on one day.
|
| If the student already has a morning interview,
| afternoon is preferred.
|
|--------------------------------------------------------------------------
*/

async function findAvailableSlot(
  studentId,
  driveId,
  date,
  durationMinutes
) {
  const drive =
    await InterviewDrive.findById(
      driveId
    );

  if (!drive) {
    throw new Error(
      "Interview drive not found."
    );
  }

  const day = new Date(date);

  const placementStart =
    parseTimeOnDate(
      day,
      drive.startTime
    );

  const placementEnd =
    parseTimeOnDate(
      day,
      drive.endTime
    );

  const studentSlots =
    await getStudentDaySlots(
      studentId,
      day
    );

  /*
   * Determine whether the student already
   * has a morning or afternoon interview.
   */

  const hasMorningInterview =
    studentSlots.some(
      (slot) =>
        getPeriod(slot.startTime) ===
        "morning"
    );

  const hasAfternoonInterview =
    studentSlots.some(
      (slot) =>
        getPeriod(slot.startTime) ===
        "afternoon"
    );

  /*
   * Build candidate periods.
   *
   * If student has morning interview:
   * try afternoon first.
   *
   * If student has afternoon interview:
   * try morning first.
   *
   * Otherwise start normally.
   */

  const candidates = [];

  const afternoonStart =
    parseTimeOnDate(
      day,
      "14:00"
    );

  if (hasMorningInterview) {
    candidates.push(
      Math.max(
        placementStart.getTime(),
        afternoonStart.getTime()
      )
    );

    candidates.push(
      placementStart.getTime()
    );
  } else if (
    hasAfternoonInterview
  ) {
    candidates.push(
      placementStart.getTime()
    );

    candidates.push(
      Math.max(
        placementStart.getTime(),
        afternoonStart.getTime()
      )
    );
  } else {
    candidates.push(
      placementStart.getTime()
    );
  }

  /*
   * Remove duplicate candidate times.
   */

  const uniqueCandidates = [
    ...new Set(candidates),
  ];

  /*
   * Search candidate periods.
   */

  for (
    const candidateTimestamp of uniqueCandidates
  ) {
    let candidateStart =
      new Date(candidateTimestamp);

    /*
     * If starting before afternoon and the
     * student already has a morning interview,
     * don't use morning unless absolutely necessary.
     */

    while (
      addMinutes(
        candidateStart,
        durationMinutes
      ) <= placementEnd
    ) {
      const candidateEnd =
        addMinutes(
          candidateStart,
          durationMinutes
        );

        const lunchStart =
          parseTimeOnDate(
            day,
            "13:00"
          );

        const lunchEnd =
          parseTimeOnDate(
            day,
            "14:00"
          );

        if (
          overlaps(
            candidateStart,
            candidateEnd,
            lunchStart,
            lunchEnd
          )
        ) {
          candidateStart =
            new Date(lunchEnd);

          continue;
        }

      /*
       * Student cannot overlap another interview.
       */

      const conflict =
        studentSlots.find(
          (slot) =>
            overlaps(
              candidateStart,
              candidateEnd,
              slot.startTime,
              slot.endTime
            )
        );

      if (!conflict) {
        /*
         * If the student already has a morning
         * interview, reject morning candidates.
         */

        if (
          hasMorningInterview &&
          getPeriod(candidateStart) ===
            "morning"
        ) {
          candidateStart =
            new Date(
              candidateEnd
            );

          continue;
        }

        /*
         * If the student already has an afternoon
         * interview, reject afternoon candidates.
         */

        if (
          hasAfternoonInterview &&
          getPeriod(candidateStart) ===
            "afternoon"
        ) {
          candidateStart =
            new Date(
              candidateEnd
            );

          continue;
        }

        return {
          startTime: candidateStart,
          endTime: candidateEnd,
        };
      }

      /*
       * Move after conflicting interview.
       */

      candidateStart =
        new Date(
          conflict.endTime
        );

      /*
       * If we are entering afternoon,
       * that's okay when morning was occupied.
       */
    }
  }

  return null;
}

/*
|--------------------------------------------------------------------------
| FIND NEXT AVAILABLE SLOT
|--------------------------------------------------------------------------
*/

async function findNextAvailableSlot(
  studentId,
  driveId,
  date,
  durationMinutes
) {
  const drive =
    await InterviewDrive.findById(
      driveId
    );

  if (!drive) {
    throw new Error(
      "Interview drive not found."
    );
  }

  const startDate =
    new Date(drive.startDate);

  const endDate =
    new Date(drive.endDate);

  /*
   * Start from requested date if supplied.
   */

  let current =
    date
      ? new Date(date)
      : new Date(startDate);

  if (current < startDate) {
    current = new Date(startDate);
  }

  while (current <= endDate) {
    const available =
      await findAvailableSlot(
        studentId,
        driveId,
        current,
        durationMinutes
      );

    if (available) {
      return available;
    }

    current.setDate(
      current.getDate() + 1
    );
  }

  return null;
}

/*
|--------------------------------------------------------------------------
| AUTO SCHEDULE DRIVE
|--------------------------------------------------------------------------
*/

async function autoScheduleDrive(
  driveId,
  students
) {
  
    console.log("SCHEDULER DRIVE ID:", driveId);
console.log("SCHEDULER DRIVE ID TYPE:", typeof driveId);
  const drive =
    await InterviewDrive.findById(
      driveId
    );

  if (!drive) {
    throw new Error(
      "Interview drive not found."
    );
  }
  

  if (
    !students ||
    students.length === 0
  ) {
    return {
      scheduledSlots: [],
      skippedStudents: [],
    };
  }

  /*
   * IMPORTANT:
   *
   * Duration comes from the drive.
   *
   * Nothing is hardcoded to 30.
   */

  const durationMinutes =
    drive.durationMinutes;

  const scheduledSlots = [];
  const skippedStudents = [];

  /*
   * Panel availability is tracked
   * separately for each panel.
   */

  const panels = [];

  for (
    let i = 1;
    i <= drive.panelCount;
    i++
  ) {
    panels.push({
      panelNumber: i,
      availableFrom: null,
    });
  }
  console.log("PANELS CREATED:");
  console.log(panels);

  console.log("PANEL COUNT:", drive.panelCount);

  for (const p of panels) {
    console.log(
      "Panel:",
      p.panelNumber,
      "Available:",
      p.availableFrom
    );
  }

  for (const student of students) {

    if (student.withdrawn) {
      skippedStudents.push({
        student: student._id,
        reason: "Student has withdrawn.",
      });

      continue;
    }
    /*
     * Prevent duplicate scheduling.
     */

    const existingSlot =
      await InterviewSlot.findOne({
        drive: drive._id,
        student: student._id,

        status: {
          $in: [
            "scheduled",
            "in-progress",
            "rescheduled",
          ],
        },
      });

    if (existingSlot) {
      skippedStudents.push({
        student: student._id,
        reason:
          "Student already scheduled for this drive.",
      });

      continue;
    }

    let assignedSlot = null;

    const startDate =
      new Date(drive.startDate);

    const endDate =
      new Date(drive.endDate);

    /*
     * Search placement days.
     */

    for (
      let current = new Date(startDate);
      current <= endDate &&
      !assignedSlot;
      current.setDate(
        current.getDate() + 1
      )
    ) {
      /*
       * Ask the normal availability
       * algorithm to respect student
       * AM/PM separation.
       */

      const available =
        await findAvailableSlot(
          student._id,
          drive._id,
          current,
          durationMinutes
        );

      if (!available) {
        continue;
      }

      /*
       * Now assign a panel.
       */

      const placementStart =
        parseTimeOnDate(
          current,
          drive.startTime
        );

      const placementEnd =
        parseTimeOnDate(
          current,
          drive.endTime
        );

            /*
       * Find the earliest available panel.
       */

      let bestPanel = null;
      let bestStart = null;

      for (const panel of panels) {
        let panelStart =
          new Date(placementStart);

        /*
         * If this panel already has an interview
         * on this day, continue after it.
         */
        if (
          panel.availableFrom &&
          isSameDay(
            panel.availableFrom,
            current
          )
        ) {
          panelStart =
            new Date(
              panel.availableFrom
            );
        }

        /*
         * Student and panel must both be available.
         */
        let candidateStart =
        panelStart > available.startTime
          ? panelStart
          : new Date(
              available.startTime
            );

        const candidateEnd =
          addMinutes(
            candidateStart,
            durationMinutes
          );

        /*
        * Do not schedule interviews during
        * the 1:00 PM - 2:00 PM lunch break.
        */
        const lunchStart =
          parseTimeOnDate(
            current,
            "13:00"
          );

        const lunchEnd =
          parseTimeOnDate(
            current,
            "14:00"
          );

        if (
          overlaps(
            candidateStart,
            candidateEnd,
            lunchStart,
            lunchEnd
          )
        ) {
          candidateStart = new Date(lunchEnd);

          const nextCandidateEnd =
            addMinutes(
              candidateStart,
              durationMinutes
            );

          if (nextCandidateEnd <= placementEnd) {
            const room = await findAvailableRoom(
              candidateStart,
              nextCandidateEnd
            );

            if (!room) {
              continue;
            }

            assignedSlot = {
              startTime: candidateStart,
              endTime: nextCandidateEnd,
              panelNumber: panel.panelNumber,
              room: room._id,
            };

            panel.availableFrom =
              nextCandidateEnd;

            break;
          }

          continue;
        }

        /*
        * Make sure the interview fits
        * inside the placement hours.
        */
        if (
          candidateEnd <= placementEnd
        ) {
          /*
           * Choose the earliest available panel.
           *
           * If multiple panels are available at
           * the same time, choose the lowest panel number.
           */
          if (
            !bestStart ||
            candidateStart < bestStart ||
            (
              candidateStart.getTime() ===
                bestStart.getTime() &&
              panel.panelNumber <
                bestPanel.panelNumber
            )
          ) {
            bestPanel = panel;
            bestStart = candidateStart;
          }
        }
      }

      /*
       * Assign the selected panel.
       */
      if (bestPanel) {
        const bestEnd =
          addMinutes(
            bestStart,
            durationMinutes
          );

        const room =
          await findAvailableRoom(
            bestStart,
            bestEnd
          );

        if (!room) {
          continue;
        }

        assignedSlot = {
          startTime: bestStart,
          endTime: bestEnd,
          panelNumber:
            bestPanel.panelNumber,
          room: room._id,
        };

        bestPanel.availableFrom =
          bestEnd;
      }

      /*
       * If no panel is free at the exact
       * student time, try the next panel.
       */
    }

    if (!assignedSlot) {
      skippedStudents.push({
        student: student._id,
        reason:
          "No available panel/time during the placement period.",
      });

      continue;
    }

    console.log("ASSIGNED SLOT");
console.log({
  student: student.name,
  panel: assignedSlot.panelNumber,
  startTime: assignedSlot.startTime,
  endTime: assignedSlot.endTime,
});
    console.log("FINAL ASSIGNED SLOT BEFORE CREATE:");
console.log(assignedSlot);
    const slot =
      await InterviewSlot.create({
        drive: drive._id,
        student: student._id,

         room: assignedSlot.room,


        panelNumber:
          assignedSlot.panelNumber,

        startTime:
          assignedSlot.startTime,

        endTime:
          assignedSlot.endTime,

        originalStartTime:
          assignedSlot.startTime,

        originalEndTime:
          assignedSlot.endTime,

        round: 1,

        status: "scheduled",
      });

    scheduledSlots.push(slot);
  }

  return {
    scheduledSlots,
    skippedStudents,
  };
}

/*
|--------------------------------------------------------------------------
| RESCHEDULE AFTER DELAY
|--------------------------------------------------------------------------
|
| IMPORTANT:
|
| originalStartTime / originalEndTime
| remain unchanged.
|
| actualStartTime / actualEndTime
| store what actually happened.
|
| startTime / endTime
| store the current schedule.
|
|--------------------------------------------------------------------------
*/

async function rescheduleAfterDelay(
  slotId,
  newStartTime,
  newEndTime
) {
  const delayedSlot =
    await InterviewSlot.findById(
      slotId
    );

  if (!delayedSlot) {
    throw new Error(
      "Interview slot not found."
    );
  }

  /*
   * Current planned timing.
   */

  const plannedStart =
    new Date(
      delayedSlot.startTime
    );

  const plannedEnd =
    new Date(
      delayedSlot.endTime
    );

  /*
   * Support:
   *
   * actualEndTime only
   */

  if (!newEndTime) {
    newEndTime = newStartTime;
    newStartTime =
      delayedSlot.actualStartTime ||
      plannedStart;
  }

  const actualStart =
    new Date(newStartTime);

  const actualEnd =
    new Date(newEndTime);

  /*
   * Store actual timing separately.
   */

  delayedSlot.actualStartTime =
    actualStart;

  delayedSlot.actualEndTime =
    actualEnd;

  /*
   * Delay relative to planned end.
   */

  const delayMinutes =
    Math.max(
      0,
      Math.round(
        (
          actualEnd.getTime() -
          plannedEnd.getTime()
        ) / 60000
      )
    );

  /*
   * Mark delayed interview.
   */

  if (
    delayedSlot.status ===
    "scheduled"
  ) {
    delayedSlot.status =
      "rescheduled";
  }

  await delayedSlot.save();

  const rescheduledSlots = [];
  const changeSummary = [];

  if (delayMinutes <= 0) {
    return {
      delayedSlot,
      rescheduledSlots,
    };
  }




  

  /*
   * Find later interviews for the same student.
   */

  const laterSlots =
    await InterviewSlot.find({
      student:
        delayedSlot.student,

      _id: {
        $ne: delayedSlot._id,
      },

      status: {
        $in: [
          "scheduled",
          "rescheduled",
        ],
      },

      startTime: {
        $gte: plannedEnd,
      },
    }).sort({
      startTime: 1,
    });

  let previousEnd =
    actualEnd;

  for (const slot of laterSlots) {
    /*
     * Preserve original schedule.
     */

    if (!slot.originalStartTime) {
      slot.originalStartTime =
        slot.startTime;
    }

    if (!slot.originalEndTime) {
      slot.originalEndTime =
        slot.endTime;
    }

    /*
     * Preserve interview duration.
     */

    const durationMinutes =
      Math.round(
        (
          new Date(
            slot.originalEndTime
          ) -
          new Date(
            slot.originalStartTime
          )
        ) / 60000
      );

    /*
     * Start after the previous actual/rescheduled
     * interview.
     */

    let newStart =
      new Date(
        slot.startTime
      );

    if (
      newStart < previousEnd
    ) {
      newStart =
        new Date(
          previousEnd
        );
    }

    /*
     * Apply delay if necessary.
     */

    const delayedStart =
      addMinutes(
        slot.startTime,
        delayMinutes
      );

    if (
      delayedStart > newStart
    ) {
      newStart =
        delayedStart;
    }

    const lunchStart =
      parseTimeOnDate(
        newStart,
        "13:00"
      );

    const lunchEnd =
      parseTimeOnDate(
        newStart,
        "14:00"
      );

    let safeStart =
      new Date(newStart);

    let safeEnd =
      addMinutes(
        safeStart,
        durationMinutes
      );

    /*
    * If interview overlaps lunch,
    * move it to 14:00.
    */

    if (
      overlaps(
        safeStart,
        safeEnd,
        lunchStart,
        lunchEnd
      )
    ) {
      safeStart =
        new Date(lunchEnd);

      safeEnd =
        addMinutes(
          safeStart,
          durationMinutes
        );
    }

    const oldStart =
      new Date(slot.startTime);

    const oldEnd =
      new Date(slot.endTime);

    slot.startTime =
      safeStart;

    slot.endTime =
      safeEnd;

    slot.status =
      "rescheduled";

    await slot.save();

    rescheduledSlots.push(slot);

    changeSummary.push({
      slotId: slot._id,

      student:
        slot.student,

      previousStart:
        oldStart,

      previousEnd:
        oldEnd,

      newStart:
        safeStart,

      newEnd:
        safeEnd,
    });
    previousEnd =
      safeEnd;
  }

  return {
    delayedSlot,

    totalMoved:
      changeSummary.length,

    changeSummary,

    rescheduledSlots,
  };
}

/*
|--------------------------------------------------------------------------
| ROOM UNAVAILABLE
|--------------------------------------------------------------------------
*/

  async function handleRoomUnavailable(
    roomId,
    fromTime,
    toTime
  ) {
    const room =
      await Room.findById(roomId);

    if (!room) {
      throw new Error("Room not found");
    }

    room.status = "maintenance";

    await room.save();

    const impactedSlots =
      await InterviewSlot.find({
        room: roomId,

        status: {
          $in: [
            "scheduled",
            "rescheduled",
            "in-progress",
          ],
        },

        startTime: {
          $lt: new Date(toTime),
        },

        endTime: {
          $gt: new Date(fromTime),
        },
      })
        .populate("student")
        .populate("drive")
        .populate("room");

    const movedRooms = [];
    const unscheduled = [];

    for (const slot of impactedSlots) {

      const replacementRooms =
        await Room.find({
          status: "available",

          _id: {
            $ne: roomId,
          },
        });

      let newRoom = null;

      for (const candidateRoom of replacementRooms) {

        const roomConflict =
          await hasRoomConflict(
            candidateRoom._id,
            slot.startTime,
            slot.endTime
          );

        if (!roomConflict) {
          newRoom = candidateRoom;
          break;
        }
      }

      if (newRoom) {

        const oldRoomName =
          slot.room.name;

        slot.room =
          newRoom._id;

        slot.status =
          "rescheduled";

        await slot.save();

        movedRooms.push({
          student:
            slot.student.name,

          drive:
            slot.drive._id,

          oldRoom:
            oldRoomName,

          newRoom:
            newRoom.name,

          startTime:
            slot.startTime,

          endTime:
            slot.endTime,
        });

      } else {

        unscheduled.push({
          student:
            slot.student.name,

          reason:
            "No alternate room available",
        });
      }
    }

    return {
      success: true,

      room:
        room.name,

      affected:
        impactedSlots.length,

      movedRooms,

      unscheduled,
    };
  }


async function getUnscheduledInterviews() {
  const drives =
    await InterviewDrive.find()
      .populate("company");

  const result = [];

  for (const drive of drives) {

    if (!drive.company) {
      continue;
    }

    const shortlistedStudents =
      await Student.find({
        skills: {
          $in:
            drive.company
              .requiredSkills || [],
        },
      });

    for (const student of shortlistedStudents) {

      const existingSlot =
        await InterviewSlot.findOne({
          student: student._id,
          drive: drive._id,
        });

      if (!existingSlot) {
        result.push({
          studentId:
            student._id,

          studentName:
            student.name,

          company:
            drive.company.name,

          reason:
            "No interview slot scheduled",
        });
      }
    }
  }

  return result;
}


async function handleStudentWithdrawal(
  studentId
) {
  const student =
    await Student.findById(
      studentId
    );

  if (!student) {
    throw new Error(
      "Student not found"
    );
  }

  student.withdrawn = true;

  await student.save();

  const slots =
    await InterviewSlot.find({
      student: studentId,
      status: {
        $in: [
          "scheduled",
          "rescheduled",
        ],
      },
    });

  for (const slot of slots) {
    slot.status = "cancelled";

    await slot.save();
  }

  return {
    success: true,
    student: student.name,
    cancelledSlots:
      slots.length,
  };
}

async function handlePanelUnavailable(
  driveId,
  panelNumber
) {
  const slots =
    await InterviewSlot.find({
      drive: driveId,
      panelNumber,
      status: {
        $in: [
          "scheduled",
          "rescheduled",
        ],
      },
    }).sort({
      startTime: 1,
    });

  const moved = [];

  for (const slot of slots) {

    const drive =
      await InterviewDrive.findById(
        slot.drive
      );

    let replacement = null;

    for (
      let panel = 1;
      panel <= drive.panelCount;
      panel++
    ) {
      if (
        panel === panelNumber
      )
        continue;

      replacement = panel;
      break;
    }

    if (replacement) {
      slot.panelNumber =
        replacement;

      slot.status =
        "rescheduled";

      await slot.save();

      moved.push(slot._id);
    }
  }

  return {
    success: true,
    movedCount:
      moved.length,
  };
}
  /*
|--------------------------------------------------------------------------
| EXPORTS
|--------------------------------------------------------------------------
*/

module.exports = {
  autoScheduleDrive,
  hasStudentConflict,
  findAvailableSlot,
  findNextAvailableSlot,
  rescheduleAfterDelay,
  handleRoomUnavailable,
  handlePanelUnavailable,
  handleStudentWithdrawal,
  getUnscheduledInterviews,
};