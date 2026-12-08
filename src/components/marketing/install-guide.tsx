"use client";

import { useEffect, useState } from "react";
import { Download, Share, SquarePlus, Smartphone, CheckCircle2, ShieldCheck, Apple } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/providers/i18n-provider";
import { cn } from "@/lib/utils";

/** Signed release APK served from public/download/. Bump the file name with each new version. */
export const APK_URL = "/download/moataz-kobra.apk";

type Platform = "android" | "ios" | "other";

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return "android";
  // iPadOS reports itself as Mac; touch support tells them apart.
  if (/iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  return "other";
}

export function InstallGuide() {
  const { locale } = useI18n();
  const L = (ar: string, en: string) => (locale === "ar" ? ar : en);
  const [platform, setPlatform] = useState<Platform | null>(null);
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform());
    setStandalone(
      window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true,
    );
  }, []);

  const showAndroid = platform !== "ios";
  const showIos = platform !== "android";

  return (
    <section className="py-14 md:py-20">
      <div className="container max-w-4xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/70 px-4 py-1.5 text-sm font-medium">
            <Smartphone className="h-4 w-4 text-primary" />
            {L("تطبيق معتز كوبرا", "Moataz KOBRA app")}
          </span>
          <h1 className="text-headline mt-5">{L("ثبّت التطبيق على موبايلك", "Install the app on your phone")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            {L(
              "تمارينك ونظامك الغذائي ومتابعتك مع الكابتن في مكان واحد — بيفتح على تسجيل الدخول على طول.",
              "Your workouts, nutrition and coach follow-up in one place — opens straight to sign-in.",
            )}
          </p>
        </div>

        {standalone && (
          <div className="mx-auto mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
            {L("التطبيق متثبّت عندك بالفعل وإنت فاتحه دلوقتي.", "The app is already installed — you're using it now.")}
          </div>
        )}

        <div className={cn("mt-10 grid gap-6", showAndroid && showIos && "md:grid-cols-2")}>
          {showAndroid && (
            <article className="rounded-3xl border border-border/60 bg-card p-6 shadow-soft md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                  <Smartphone className="h-6 w-6" />
                </span>
                <h2 className="text-xl font-semibold">{L("أندرويد", "Android")}</h2>
              </div>

              <Button asChild size="lg" className="mt-6 w-full">
                <a href={APK_URL} download>
                  <Download className="h-5 w-5" />
                  {L("تحميل التطبيق (APK)", "Download the app (APK)")}
                </a>
              </Button>
              <p className="mt-2 text-center text-xs text-muted-foreground">{L("حوالي ٨ ميجا", "About 8 MB")}</p>

              <ol className="mt-6 space-y-3 text-sm leading-relaxed">
                <Step n={1}>{L("دوس على زرار التحميل وانتظر لحد ما الملف ينزل.", "Tap the download button and wait for the file.")}</Step>
                <Step n={2}>{L("افتح الملف من الإشعارات أو من فولدر التنزيلات.", "Open the file from notifications or Downloads.")}</Step>
                <Step n={3}>
                  {L(
                    "لو ظهرلك تنبيه، اختار «الإعدادات» وفعّل «السماح من هذا المصدر»، وارجع دوس «تثبيت».",
                    "If prompted, open Settings, enable “Allow from this source”, then tap Install.",
                  )}
                </Step>
                <Step n={4}>{L("افتح التطبيق وسجّل دخولك.", "Open the app and sign in.")}</Step>
              </ol>
              <p className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                {L(
                  "التطبيق موقّع ورسمي من الكابتن معتز كوبرا. التنبيه ده عادي لأي تطبيق بيتنزّل من برّه جوجل بلاي.",
                  "The app is officially signed by Coach Moataz KOBRA. This warning is normal for apps installed outside Google Play.",
                )}
              </p>
            </article>
          )}

          {showIos && (
            <article className="rounded-3xl border border-border/60 bg-card p-6 shadow-soft md:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                  <Apple className="h-6 w-6" />
                </span>
                <h2 className="text-xl font-semibold">{L("آيفون", "iPhone")}</h2>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                {L(
                  "على الآيفون التطبيق بيتثبّت من المتصفح نفسه ويشتغل زي أي تطبيق على الشاشة الرئيسية.",
                  "On iPhone the app installs from the browser and runs like any app on your home screen.",
                )}
              </p>

              <ol className="mt-6 space-y-3 text-sm leading-relaxed">
                <Step n={1}>
                  {L("افتح الموقع من متصفح ", "Open this site in ")}
                  <b>Safari</b>
                  {L(" (مش من إنستجرام أو فيسبوك).", " (not inside Instagram or Facebook).")}
                </Step>
                <Step n={2}>
                  {L("دوس على زرار المشاركة ", "Tap the Share button ")}
                  <Share className="inline h-4 w-4 align-text-bottom text-primary" aria-hidden />
                  {L(" تحت الشاشة.", " at the bottom of the screen.")}
                </Step>
                <Step n={3}>
                  {L("انزل واختار «إضافة إلى الشاشة الرئيسية» ", "Scroll and choose “Add to Home Screen” ")}
                  <SquarePlus className="inline h-4 w-4 align-text-bottom text-primary" aria-hidden />
                </Step>
                <Step n={4}>{L("دوس «إضافة» فوق على اليمين.", "Tap “Add” in the top corner.")}</Step>
                <Step n={5}>{L("هتلاقي أيقونة معتز كوبرا على الشاشة — افتحها وسجّل دخولك.", "Find the Moataz KOBRA icon on your home screen, open it and sign in.")}</Step>
              </ol>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
        {n}
      </span>
      <span className="pt-0.5">{children}</span>
    </li>
  );
}
