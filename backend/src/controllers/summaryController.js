const prisma = require("../prisma");

async function getBatchSummary(req, res) {
  try {
    const { id } = req.params;
    const batch = await prisma.batch.findUnique({
      where: { id },
      include: {
        trainers: true,
        students: true,
        sessions: { include: { attendance: true } },
      },
    });

    if (!batch) {
      return res.status(404).json({ message: "Batch not found." });
    }
    if (req.user?.role === "INSTITUTION" && req.user.institutionId !== batch.institutionId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const attendance = batch.sessions.flatMap((session) => session.attendance);
    return res.json({
      batch_id: batch.id,
      name: batch.name,
      institution_id: batch.institutionId,
      trainer_count: batch.trainers.length,
      student_count: batch.students.length,
      session_count: batch.sessions.length,
      attendance_count: attendance.length,
      present_count: attendance.filter((a) => a.status === "PRESENT").length,
      absent_count: attendance.filter((a) => a.status === "ABSENT").length,
      late_count: attendance.filter((a) => a.status === "LATE").length,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch batch summary.", error: error.message });
  }
}

async function getInstitutionSummary(req, res) {
  try {
    const { id } = req.params;
    const batches = await prisma.batch.findMany({
      where: { institutionId: id },
      include: {
        trainers: true,
        students: true,
        sessions: { include: { attendance: true } },
      },
    });

    const totals = batches.reduce(
      (acc, batch) => {
        const attendance = batch.sessions.flatMap((s) => s.attendance);
        acc.batch_count += 1;
        acc.trainer_count += batch.trainers.length;
        acc.student_count += batch.students.length;
        acc.session_count += batch.sessions.length;
        acc.attendance_count += attendance.length;
        acc.present_count += attendance.filter((a) => a.status === "PRESENT").length;
        acc.absent_count += attendance.filter((a) => a.status === "ABSENT").length;
        acc.late_count += attendance.filter((a) => a.status === "LATE").length;
        return acc;
      },
      {
        institution_id: id,
        batch_count: 0,
        trainer_count: 0,
        student_count: 0,
        session_count: 0,
        attendance_count: 0,
        present_count: 0,
        absent_count: 0,
        late_count: 0,
      },
    );

    return res.json(totals);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch institution summary.", error: error.message });
  }
}

async function getProgrammeSummary(_req, res) {
  try {
    const batches = await prisma.batch.findMany({
      include: {
        trainers: true,
        students: true,
        sessions: { include: { attendance: true } },
      },
    });

    const totals = batches.reduce(
      (acc, batch) => {
        const attendance = batch.sessions.flatMap((s) => s.attendance);
        acc.batch_count += 1;
        acc.institution_ids.add(batch.institutionId);
        acc.trainer_count += batch.trainers.length;
        acc.student_count += batch.students.length;
        acc.session_count += batch.sessions.length;
        acc.attendance_count += attendance.length;
        acc.present_count += attendance.filter((a) => a.status === "PRESENT").length;
        acc.absent_count += attendance.filter((a) => a.status === "ABSENT").length;
        acc.late_count += attendance.filter((a) => a.status === "LATE").length;
        return acc;
      },
      {
        batch_count: 0,
        institution_ids: new Set(),
        trainer_count: 0,
        student_count: 0,
        session_count: 0,
        attendance_count: 0,
        present_count: 0,
        absent_count: 0,
        late_count: 0,
      },
    );

    return res.json({
      institution_count: totals.institution_ids.size,
      batch_count: totals.batch_count,
      trainer_count: totals.trainer_count,
      student_count: totals.student_count,
      session_count: totals.session_count,
      attendance_count: totals.attendance_count,
      present_count: totals.present_count,
      absent_count: totals.absent_count,
      late_count: totals.late_count,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch programme summary.", error: error.message });
  }
}

async function getInstitutionsSummary(_req, res) {
  try {
    const institutionRows = await prisma.batch.groupBy({
      by: ["institutionId"],
    });

    const summaries = [];
    for (const row of institutionRows) {
      const id = row.institutionId;
      const batches = await prisma.batch.findMany({
        where: { institutionId: id },
        include: {
          trainers: true,
          students: true,
          sessions: { include: { attendance: true } },
        },
      });

      const summary = batches.reduce(
        (acc, batch) => {
          const attendance = batch.sessions.flatMap((s) => s.attendance);
          acc.batch_count += 1;
          acc.trainer_count += batch.trainers.length;
          acc.student_count += batch.students.length;
          acc.session_count += batch.sessions.length;
          acc.attendance_count += attendance.length;
          acc.present_count += attendance.filter((a) => a.status === "PRESENT").length;
          acc.absent_count += attendance.filter((a) => a.status === "ABSENT").length;
          acc.late_count += attendance.filter((a) => a.status === "LATE").length;
          return acc;
        },
        {
          institution_id: id,
          batch_count: 0,
          trainer_count: 0,
          student_count: 0,
          session_count: 0,
          attendance_count: 0,
          present_count: 0,
          absent_count: 0,
          late_count: 0,
        },
      );

      summaries.push(summary);
    }

    return res.json(summaries);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch institutions summary.", error: error.message });
  }
}

module.exports = {
  getBatchSummary,
  getInstitutionSummary,
  getProgrammeSummary,
  getInstitutionsSummary,
};
