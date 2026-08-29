const express = require("express");
const InterviewSlot = require("../models/InterviewSlot");
const InterviewDrive = require("../models/InterviewDrive");

const {
  shortlistStudents,
} = require("../services/shortlistingService");

const {
  autoScheduleDrive,
  hasStudentConflict,
  findAvailableSlot,
  rescheduleAfterDelay,
  handleRoomUnavailable,
  handleStudentWithdrawal,
} = require("../services/schedulerService");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| CREATE INTERVIEW SLOT
|--------------------------------------------------------------------------
*/
router.post("/", async (req, res) => {
  try {
    const {
      student,
      drive,
      startTime,
      endTime,
      round = 1,
      panelNumber = 1,
      status = "scheduled",
    } = req.body;

    if (
      !student ||
      !drive ||
      !startTime ||
      !endTime
    ) {
      return res.status(400).json({
        success: false,
        message:
          "student, drive, startTime and endTime are required.",
      });
    }

    /*
     * Check student time conflict.
     */
    const conflict =
      await hasStudentConflict(
        student,
        startTime,
        endTime
      );

    if (conflict) {
      return res.status(409).json({
        success: false,
        message:
          "Student already has an interview during this time.",
        conflictingSlot: conflict,
      });
    }

    const slot =
      await InterviewSlot.create({
        student,
        drive,
        startTime,
        endTime,
        round,
        panelNumber,
        status,
      });

    res.status(201).json({
      success: true,
      message:
        "Interview slot created successfully.",
      slot,
    });
  } catch (error) {
    console.error(
      "Create slot error:",
      error
    );

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

/*
|--------------------------------------------------------------------------
| AUTO-SCHEDULE
|--------------------------------------------------------------------------
*/
/*router.post(
  "/auto-schedule",
  async (req, res) => {
    try {
      const {
        student,
        drive,
        date,
        durationMinutes = 60,
        round = 1,
        panelNumber = 1,
      } = req.body;

      if (!student || !drive || !date) {
        return res.status(400).json({
          success: false,
          message:
            "student, drive and date are required.",
        });
      }

      const availableSlot =
        await findAvailableSlot(
          student,
          drive,
          date,
          durationMinutes
        );

      if (!availableSlot) {
        return res.status(409).json({
          success: false,
          message:
            "No available interview slot found within the placement period.",
        });
      }

      const slot =
        await InterviewSlot.create({
          student,
          drive,
          startTime:
            availableSlot.startTime,
          endTime:
            availableSlot.endTime,
          round,
          panelNumber,
          status: "scheduled",
        });

      res.status(201).json({
        success: true,
        message:
          "Interview automatically scheduled successfully.",
        slot,
      });
    } catch (error) {
      console.error(
        "Auto schedule error:",
        error
      );

      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);
*/
/*
|--------------------------------------------------------------------------
| GET ALL SLOTS
|--------------------------------------------------------------------------
*/
router.get("/", async (req, res) => {
  try {
    const slots =
      await InterviewSlot.find()
        .populate("student")
        .populate({
          path: "drive",
          populate: {
            path: "company",
          },
        })
        .sort({
          startTime: 1,
        });

    res.json({
      success: true,
      count: slots.length,
      slots,
    });
  } catch (error) {
    console.error(
      "Get slots error:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

/*
|--------------------------------------------------------------------------
| DELAY INTERVIEW
|--------------------------------------------------------------------------
|
| Example:
|
| TCS planned:
| 11:00 → 11:30
|
| TCS actually finishes:
| 14:45
|
| Then later interviews of the same student
| are automatically moved.
|
*/
router.patch(
  "/:id/delay",
  async (req, res) => {
    try {
      const { actualEndTime } =
        req.body;

      if (!actualEndTime) {
        return res.status(400).json({
          success: false,
          message:
            "actualEndTime is required.",
        });
      }

      const result =
        await rescheduleAfterDelay(
          req.params.id,
          actualEndTime
        );

      res.json({
        success: true,
        message:
          "Interview delay recorded and later interviews rescheduled successfully.",

        delayedSlot:
          result.delayedSlot,

        totalMoved:
          result.totalMoved,

        changeSummary:
          result.changeSummary,

        rescheduledSlots:
          result.rescheduledSlots,
      });
    } catch (error) {
       console.error("DELAY ERROR:");
        console.error(error.stack);

        res.status(400).json({
            success: false,
            message: error.message,
        });

    }
  }
);



/*
|--------------------------------------------------------------------------
| DELETE ONE SLOT
|--------------------------------------------------------------------------
*/
router.delete(
  "/:id",
  async (req, res) => {
    try {
      const slot =
        await InterviewSlot.findByIdAndDelete(
          req.params.id
        );

      if (!slot) {
        return res.status(404).json({
          success: false,
          message:
            "Interview slot not found.",
        });
      }

      res.json({
        success: true,
        message:
          "Interview slot deleted successfully.",
        slot,
      });
    } catch (error) {
      console.error(
        "Delete slot error:",
        error
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| DELETE SLOTS FOR A DRIVE
|--------------------------------------------------------------------------
*/
router.delete(
  "/drive/:driveId",
  async (req, res) => {
    try {
      const result =
        await InterviewSlot.deleteMany({
          drive: req.params.driveId,
        });

      res.json({
        success: true,
        message:
          "Interview slots deleted successfully.",
        deletedCount:
          result.deletedCount,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| DELETE ALL SLOTS
|--------------------------------------------------------------------------
*/
router.delete("/", async (req, res) => {
  try {
    const result =
      await InterviewSlot.deleteMany({});

    res.json({
      success: true,
      message:
        "All interview slots deleted successfully.",
      deletedCount:
        result.deletedCount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

router.post(
  "/auto-schedule-drive/:driveId",
  async (req, res) => {
    try {
      const drive =
        await InterviewDrive.findById(
          req.params.driveId
        ).populate("company");

      if (!drive) {
        return res.status(404).json({
          success: false,
          message: "Drive not found",
        });
      }

      const shortlist =
        await shortlistStudents(
          drive._id
        );

      const result =
        await autoScheduleDrive(
          drive._id,
          shortlist.students
        );

      res.json({
        success: true,
        ...result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| PANEL DROPOUT
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| PANEL DROPOUT
|--------------------------------------------------------------------------
*/

router.patch(
  "/drive/:driveId/panel/:panelNumber/dropout",
  async (req, res) => {
    try {
      const { driveId, panelNumber } = req.params;

      const drive =
        await InterviewDrive.findById(driveId);

      if (!drive) {
        return res.status(404).json({
          success: false,
          message: "Interview drive not found.",
        });
      }

      const panel = Number(panelNumber);

      if (
        panel < 1 ||
        panel > drive.panelCount
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid panel number.",
        });
      }

      /*
       * Initialize panel availability.
       */
      if (
        !drive.panelAvailability ||
        drive.panelAvailability.length === 0
      ) {
        drive.panelAvailability =
          Array(drive.panelCount).fill(true);
      }

      /*
       * Mark panel unavailable.
       */
      drive.panelAvailability[panel - 1] = false;

      await drive.save();

      /*
       * Find interviews currently assigned
       * to the dropped panel.
       */
      const affectedSlots =
        await InterviewSlot.find({
          drive: driveId,
          panelNumber: panel,
          status: {
            $in: [
              "scheduled",
              "rescheduled",
            ],
          },
        });

      const rescheduledSlots = [];
      const unscheduledSlots = [];

      /*
       * Process each affected interview.
       */
      for (const slot of affectedSlots) {
        const duration =
          new Date(slot.endTime).getTime() -
          new Date(slot.startTime).getTime();

        const studentId = slot.student;

        /*
         * Start searching from the current
         * interview time.
         */
        let searchTime =
          new Date(slot.startTime);

        let newPanel = null;
        let newStartTime = null;
        let newEndTime = null;

        /*
         * Search until the end of the drive day.
         */
        const driveEnd =
          new Date(slot.startTime);

        const [endHour, endMinute] =
          drive.endTime
            .split(":")
            .map(Number);

        driveEnd.setHours(
          endHour,
          endMinute,
          0,
          0
        );

        while (
          searchTime.getTime() + duration <=
          driveEnd.getTime()
        ) {
          const candidateEnd =
            new Date(
              searchTime.getTime() + duration
            );

          /*
           * Skip lunch period 1 PM - 2 PM.
           */
          const lunchStart =
            new Date(searchTime);

          lunchStart.setHours(
            13,
            0,
            0,
            0
          );

          const lunchEnd =
            new Date(searchTime);

          lunchEnd.setHours(
            14,
            0,
            0,
            0
          );

          if (
            searchTime < lunchEnd &&
            candidateEnd > lunchStart
          ) {
            searchTime =
              new Date(lunchEnd);

            continue;
          }

          /*
           * Try every available panel.
           */
          for (
            let p = 1;
            p <= drive.panelCount;
            p++
          ) {
            /*
             * Never use dropped panel.
             */
            if (p === panel) {
              continue;
            }

            /*
             * Never use another unavailable panel.
             */
            if (
              drive.panelAvailability &&
              drive.panelAvailability[p - 1] === false
            ) {
              continue;
            }

            /*
             * Check panel conflict.
             */
            const panelConflict =
              await InterviewSlot.findOne({
                _id: {
                  $ne: slot._id,
                },

                drive: driveId,

                panelNumber: p,

                status: {
                  $in: [
                    "scheduled",
                    "in-progress",
                    "rescheduled",
                  ],
                },

                startTime: {
                  $lt: candidateEnd,
                },

                endTime: {
                  $gt: searchTime,
                },
              });

            if (panelConflict) {
              continue;
            }

            /*
             * Check student conflict across
             * all companies.
             */
            const studentConflict =
              await InterviewSlot.findOne({
                _id: {
                  $ne: slot._id,
                },

                student: studentId,

                status: {
                  $in: [
                    "scheduled",
                    "in-progress",
                    "rescheduled",
                  ],
                },

                startTime: {
                  $lt: candidateEnd,
                },

                endTime: {
                  $gt: searchTime,
                },
              });

            if (studentConflict) {
              continue;
            }

            /*
             * Valid replacement found.
             */
            newPanel = p;
            newStartTime =
              new Date(searchTime);
            newEndTime =
              candidateEnd;

            break;
          }

          if (newPanel) {
            break;
          }

          /*
           * Move to next 30-minute interval.
           */
          searchTime =
            new Date(
              searchTime.getTime() +
              30 * 60000
            );
        }

        /*
         * Apply rescheduling result.
         */
        slot.status = "rescheduled";

        if (newPanel) {
          slot.panelNumber = newPanel;
          slot.startTime = newStartTime;
          slot.endTime = newEndTime;

          await slot.save();

          rescheduledSlots.push({
            slotId: slot._id,
            student: slot.student,
            panelNumber: newPanel,
            startTime: newStartTime,
            endTime: newEndTime,
          });
        } else {
          await slot.save();

          unscheduledSlots.push({
            slotId: slot._id,
            student: slot.student,
            reason:
              "No available panel/time found after panel dropout.",
          });
        }
      }

      res.json({
        success: true,
        message:
          "Panel marked unavailable and affected interviews replanned successfully.",

        panelNumber: panel,

        affectedSlots:
          affectedSlots.length,

        rescheduledCount:
          rescheduledSlots.length,

        unscheduledCount:
          unscheduledSlots.length,

        rescheduledSlots,

        unscheduledSlots,

        panelAvailability:
          drive.panelAvailability,
      });

    } catch (error) {
      console.error(
        "PANEL DROPOUT ERROR:"
      );

      console.error(
        error.stack
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| RESET PANEL AVAILABILITY
|--------------------------------------------------------------------------
*/

router.patch(
  "/drive/:driveId/panel/:panelNumber/restore",
  async (req, res) => {
    try {
      const { driveId, panelNumber } = req.params;

      const drive =
        await InterviewDrive.findById(driveId);

      if (!drive) {
        return res.status(404).json({
          success: false,
          message: "Interview drive not found.",
        });
      }

      const panel = Number(panelNumber);

      if (
        panel < 1 ||
        panel > drive.panelCount
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid panel number.",
        });
      }

      if (
        !drive.panelAvailability ||
        drive.panelAvailability.length === 0
      ) {
        drive.panelAvailability =
          Array(drive.panelCount).fill(true);
      }

      drive.panelAvailability[panel - 1] = true;

      await drive.save();

      res.json({
        success: true,
        message:
          "Panel restored successfully.",
        panelNumber: panel,
        panelAvailability:
          drive.panelAvailability,
      });

    } catch (error) {
      console.error(
        "PANEL RESTORE ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| ROOM UNAVAILABLE
|--------------------------------------------------------------------------
*/

router.patch(
  "/room/:roomId/unavailable",
  async (req, res) => {
    try {

      const { roomId } = req.params;

      const {
        fromTime,
        toTime,
      } = req.body;

      const result =
        await handleRoomUnavailable(
          roomId,
          fromTime,
          toTime
        );

      res.json(result);

    } catch (error) {

      console.error(
        "ROOM UNAVAILABLE ERROR:"
      );

      console.error(
        error.stack
      );

      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }
);


router.patch(
  "/student/:studentId/withdraw",
  async (req, res) => {
    try {
      const result =
        await handleStudentWithdrawal(
          req.params.studentId
        );

      res.json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

module.exports = router;