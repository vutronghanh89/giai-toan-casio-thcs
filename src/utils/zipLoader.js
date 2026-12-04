import JSZip from "jszip";

export async function loadLessonFromZip(file) {
  const zip = await JSZip.loadAsync(file);
  const dataFile = zip.file("data.json");
  if (!dataFile) {
    throw new Error("Không tìm thấy tệp data.json trong gói .zip!");
  }

  const rawJson = await dataFile.async("string");
  const lessonData = JSON.parse(rawJson);

  const enrichedSteps = await Promise.all(
    lessonData.steps.map(async (step, idx) => {
      const audioEntry =
        zip.file(`step_${idx}.mp3`) ||
        zip.file(`audio/step_${idx}.mp3`);
      let audioUrl = null;
      if (audioEntry) {
        const blob = await audioEntry.async("blob");
        audioUrl = URL.createObjectURL(blob);
      }
      return { ...step, audioUrl };
    })
  );

  return {
    ...lessonData,
    steps: enrichedSteps
  };
}
