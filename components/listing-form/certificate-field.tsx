"use client";

import { useRef, useTransition } from "react";
import { FileCheck2, Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "@/lib/toast";

import { Spinner } from "@/components/ui/spinner";
import { addMaterialCertificate, removeMaterialCertificate } from "@/lib/listing-actions";
import { CERTIFICATE_ACCEPT, checkCertificate } from "@/lib/market/certificate";
import { useListingWizard } from "./context";
import { hintClass } from "./styles";

const button =
  "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-[#d5e2dc] bg-white px-4 text-sm font-semibold hover:bg-[#f4f8f6] disabled:cursor-wait disabled:opacity-60";

// Categories with a material status (prayer beads): a lab certificate, kept
// private, confirms the material after our team checks it and lifts the
// price cap. Needs the saved draft
export default function CertificateField() {
  const t = useTranslations("ListingForm.certificate");
  const { mode, category, listing, setListing } = useListingWizard();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  if (mode !== "personal" || !category?.material_status || !listing) return null;

  const uploaded = !!listing.has_material_certificate;

  function upload(file: File) {
    const problem = checkCertificate(file);
    if (problem) {
      toast.error(t(problem));
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    startTransition(async () => {
      const result = await addMaterialCertificate(mode, listing!.id, formData);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setListing({ ...listing!, ...result.data.listing, has_material_certificate: true });
      if (result.data.message) toast.success(result.data.message);
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await removeMaterialCertificate(mode, listing!.id);
      if (!result.ok) toast.error(result.message);
      else setListing({ ...listing!, ...result.data.listing, has_material_certificate: false });
    });
  }

  return (
    <section className="mt-6 rounded-xl border border-[#efe8db] bg-[#faf7ef] p-4">
      <h3 className="flex items-center gap-2 text-sm font-bold text-[#1A1A14]">
        <FileCheck2 className="size-4 text-[#1B6B4A]" aria-hidden />
        {t("title")}
      </h3>
      <p className={`${hintClass} mt-1`}>{uploaded ? t("uploaded") : t("hint")}</p>

      <input
        ref={inputRef}
        type="file"
        accept={CERTIFICATE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) upload(file);
        }}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={isPending} onClick={() => inputRef.current?.click()} className={button}>
          {isPending ? <Spinner className="size-4" /> : <Upload className="size-4" aria-hidden />}
          {uploaded ? t("replace") : t("add")}
        </button>
        {uploaded && (
          <button type="button" disabled={isPending} onClick={remove} className={button}>
            {t("remove")}
          </button>
        )}
      </div>
    </section>
  );
}
