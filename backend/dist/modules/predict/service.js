import { prisma } from "../../setup/prisma.js";
export async function predictAttendanceAndWaste(date, mealType) {
    const day = date.getDay();
    const pastWeeks = new Date(date.getTime() - 12 * 7 * 24 * 60 * 60 * 1000);
    const attendances = await prisma.attendance.findMany({ where: { date: { gte: pastWeeks, lt: date } } });
    let count = 0;
    let total = 0;
    for (const a of attendances) {
        if (a.date.getDay() !== day)
            continue;
        const present = (mealType === "BREAKFAST" && a.breakfast) || (mealType === "LUNCH" && a.lunch) || (mealType === "DINNER" && a.dinner);
        if (present)
            count++;
        total++;
    }
    const predictedAttendance = total > 0 ? Math.round((count / total) * 100) : 0;
    const wastes = await prisma.waste.findMany({ where: { date: { gte: pastWeeks, lt: date }, mealType } });
    const predictedWaste = wastes.length > 0 ? wastes.reduce((s, w) => s + w.wasteAmountKg, 0) / wastes.length : 0;
    return { predictedAttendance, predictedWaste };
}
