import breathingImg from "@/assets/illus-breathing.png";
import careerImg from "@/assets/illus-career.png";
import journalingImg from "@/assets/illus-journaling.png";
import meditationImg from "@/assets/illus-meditation.png";
import nutritionImg from "@/assets/illus-nutrition.png";
import sleepImg from "@/assets/illus-sleep.png";
import studyImg from "@/assets/illus-study.png";
import walkingImg from "@/assets/illus-walking.png";
import waterImg from "@/assets/illus-water.png";
import type { IllustrationKey } from "@/lib/telmah-journey";

export const TELMAH_ILLUSTRATIONS: Record<IllustrationKey, { src: string; alt: string }> = {
  meditation: { src: meditationImg, alt: "تصویرسازی مدیتیشن آرام" },
  breathing: { src: breathingImg, alt: "تصویرسازی تمرین تنفس عمیق" },
  journaling: { src: journalingImg, alt: "تصویرسازی خودآگاهی و نوشتن در دفترچه" },
  walking: { src: walkingImg, alt: "تصویرسازی پیاده‌روی آرام در طبیعت" },
  nutrition: { src: nutritionImg, alt: "تصویرسازی تغذیه متعادل و سالم" },
  water: { src: waterImg, alt: "تصویرسازی نوشیدن آب کافی" },
  sleep: { src: sleepImg, alt: "تصویرسازی خواب آرام و استراحت" },
  study: { src: studyImg, alt: "تصویرسازی مطالعه و یادگیری" },
  career: { src: careerImg, alt: "تصویرسازی رشد شغلی و حرفه‌ای" },
};