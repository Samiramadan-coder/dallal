"use client";

import { useEffect, useState } from "react";
import { toast } from "@/lib/toast";
import { useTranslations } from "next-intl";
import { AtSign, MapPin, Phone, Store, User } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  useForm,
  SubmitHandler,
  type FieldPath,
} from "react-hook-form";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { fieldA11yProps } from "@/components/form/input";
import AuthField from "@/components/auth/auth-field";
import SubmitBtn from "@/components/auth/submit-btn";
import {
  getWaitlistCities,
  joinMerchantWaitlist,
  joinWaitlist,
} from "@/lib/waitlist";
import { useUser } from "@/providers/user-data";
import {
  type City,
  Country,
  type Phone as UserPhone,
} from "@/types/global";
import {
  MerchantWaitlistFormData,
  merchantWaitlistSchema,
  WaitlistFormData,
  waitlistSchema,
} from "@/types/waitlist";

// user: "notify me when it launches"; merchant: "I want to open a store there"
export type WaitlistType = "user" | "merchant";

const INPUT_GROUP = "h-11 rounded-xl border-[rgba(27,107,74,0.18)] bg-white";
const INPUT = "placeholder:text-sm placeholder:text-[#B5B0A0]";

// The waitlist of a coming-soon country. `country` null = closed
export default function WaitlistDialog({
  country,
  onOpenChange,
  type = "user",
}: {
  country: Country | null;
  onOpenChange: (open: boolean) => void;
  type?: WaitlistType;
}) {
  return (
    <Dialog open={!!country} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto bg-card-foreground p-6 text-foreground sm:max-w-105 sm:p-8">
        {/* Keyed so each country starts with a fresh form */}
        {country && (
          <WaitlistForms
            key={`${country.code}-${type}`}
            country={country}
            initialType={type}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

// Either form, with a link to the other one
function WaitlistForms({
  country,
  initialType,
  onDone,
}: {
  country: Country;
  initialType: WaitlistType;
  onDone: () => void;
}) {
  const t = useTranslations("Waitlist");
  const [type, setType] = useState(initialType);
  const other: WaitlistType = type === "user" ? "merchant" : "user";

  return (
    <>
      {type === "user" ? (
        <WaitlistForm country={country} onDone={onDone} />
      ) : (
        <MerchantWaitlistForm country={country} onDone={onDone} />
      )}
      <p className="mt-5 text-center text-sm text-[#8A8678]">
        {t(`switch.${other}.question`)}{" "}
        <button
          type="button"
          onClick={() => setType(other)}
          className="cursor-pointer font-semibold text-[#1B6B4A] underline-offset-4 hover:underline"
        >
          {t(`switch.${other}.action`)}
        </button>
      </p>
    </>
  );
}

function WaitlistHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const t = useTranslations("Waitlist");
  return (
    <div className="mb-6 pe-6 text-center sm:text-start">
      <span className="mb-3 inline-block rounded-full border border-primary/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8A6A1F] rtl:tracking-normal">
        {t("comingSoon")}
      </span>
      <DialogTitle className="text-2xl font-bold text-[#1A1A14] ltr:font-playfair">
        {title}
      </DialogTitle>
      <DialogDescription className="mt-2 text-sm leading-relaxed text-[#8A8678]">
        {description}
      </DialogDescription>
    </div>
  );
}

function WaitlistForm({
  country,
  onDone,
}: {
  country: Country;
  onDone: () => void;
}) {
  const t = useTranslations("Waitlist");
  const { user } = useUser();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistFormData>({
    resolver: zodResolver(waitlistSchema(t)),
    // Signed-in users only need to confirm
    defaultValues: { name: user?.name ?? "", contact: user?.email ?? "" },
  });

  const onSubmit: SubmitHandler<WaitlistFormData> = async (data) => {
    const result = await joinWaitlist(country.code, data);

    if (result.ok) {
      toast.success(
        result.data.message || t("success", { country: country.name }),
      );
      onDone();
      return;
    }

    for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
      // The API reports the channel it got ("email" / "phone")
      const name = field === "email" || field === "phone" ? "contact" : field;
      setError(name as FieldPath<WaitlistFormData>, {
        type: "server",
        message,
      });
    }
    toast.error(result.message);
  };

  return (
    <>
      <WaitlistHeader
        title={t("title", { country: country.name })}
        description={t("description", { country: country.name })}
      />

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <AuthField
          id="waitlist_name"
          label={t("fields.name.label")}
          error={errors.name}
          required
        >
          <InputGroup className={INPUT_GROUP}>
            <InputGroupAddon>
              <User />
            </InputGroupAddon>
            <InputGroupInput
              {...register("name")}
              {...fieldA11yProps("waitlist_name", errors.name)}
              autoComplete="name"
              placeholder={t("fields.name.placeholder")}
              className={INPUT}
            />
          </InputGroup>
        </AuthField>

        <AuthField
          id="waitlist_contact"
          label={t("fields.contact.label")}
          error={errors.contact}
          required
        >
          <InputGroup className={INPUT_GROUP}>
            <InputGroupAddon>
              <AtSign />
            </InputGroupAddon>
            <InputGroupInput
              {...register("contact")}
              {...fieldA11yProps("waitlist_contact", errors.contact)}
              dir="ltr"
              autoComplete="email"
              placeholder={t("fields.contact.placeholder")}
              className={INPUT}
            />
          </InputGroup>
        </AuthField>

        <SubmitBtn loading={isSubmitting}>{t("submit")}</SubmitBtn>
      </form>
    </>
  );
}

// type: merchant (shop name, city, phone). Our team contacts them when the
// country opens
function MerchantWaitlistForm({
  country,
  onDone,
}: {
  country: Country;
  onDone: () => void;
}) {
  const t = useTranslations("Waitlist");
  const { user } = useUser();

  // The country's cities; null while loading. The form is keyed by
  // country, so this loads once per country
  const [cities, setCities] = useState<City[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    getWaitlistCities(country.code)
      .catch(() => [])
      .then((list) => !cancelled && setCities(list));
    return () => {
      cancelled = true;
    };
  }, [country.code]);

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<MerchantWaitlistFormData>({
    resolver: zodResolver(merchantWaitlistSchema(t)),
    defaultValues: { shop_name: "", city: "", phone: primaryPhone(user?.phones) ?? "" },
  });

  const onSubmit: SubmitHandler<MerchantWaitlistFormData> = async (data) => {
    const result = await joinMerchantWaitlist(country.code, data);

    if (result.ok) {
      toast.success(
        result.data.message || t("merchant.success", { country: country.name }),
      );
      onDone();
      return;
    }

    for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
      if (field === "shop_name" || field === "city" || field === "phone") {
        setError(field, { type: "server", message });
      }
    }
    toast.error(result.message);
  };

  return (
    <>
      <WaitlistHeader
        title={t("merchant.title", { country: country.name })}
        description={t("merchant.description", { country: country.name })}
      />

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <AuthField
          id="waitlist_shop_name"
          label={t("merchant.fields.shopName.label")}
          error={errors.shop_name}
          required
        >
          <InputGroup className={INPUT_GROUP}>
            <InputGroupAddon>
              <Store />
            </InputGroupAddon>
            <InputGroupInput
              {...register("shop_name")}
              {...fieldA11yProps("waitlist_shop_name", errors.shop_name)}
              autoComplete="organization"
              placeholder={t("merchant.fields.shopName.placeholder")}
              className={INPUT}
            />
          </InputGroup>
        </AuthField>

        <AuthField
          id="waitlist_city"
          label={t("merchant.fields.city.label")}
          error={errors.city}
          required
        >
          {cities === null || cities.length > 0 ? (
            // The API takes the city's name, so that's the value
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <Select
                  name={field.name}
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={cities === null}
                >
                  <SelectTrigger
                    {...fieldA11yProps("waitlist_city", errors.city)}
                    onBlur={field.onBlur}
                    className={`${INPUT_GROUP} w-full px-3 data-[size=default]:h-11`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {cities === null ? (
                        <Spinner className="size-4 text-muted-foreground" />
                      ) : (
                        <MapPin className="size-4 text-muted-foreground" />
                      )}
                      <SelectValue
                        placeholder={t("merchant.fields.city.select")}
                      />
                    </span>
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {cities?.map((city) => (
                      <SelectItem key={city.id} value={city.name}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          ) : (
            // No cities set up for this country yet: type it
            <InputGroup className={INPUT_GROUP}>
              <InputGroupAddon>
                <MapPin />
              </InputGroupAddon>
              <InputGroupInput
                {...register("city")}
                {...fieldA11yProps("waitlist_city", errors.city)}
                autoComplete="address-level2"
                placeholder={t("merchant.fields.city.placeholder")}
                className={INPUT}
              />
            </InputGroup>
          )}
        </AuthField>

        <AuthField
          id="waitlist_phone"
          label={t("merchant.fields.phone.label")}
          error={errors.phone}
          required
        >
          <InputGroup className={INPUT_GROUP}>
            <InputGroupAddon>
              <Phone />
            </InputGroupAddon>
            <InputGroupInput
              {...register("phone")}
              {...fieldA11yProps("waitlist_phone", errors.phone)}
              type="tel"
              dir="ltr"
              autoComplete="tel"
              placeholder={`${country.dial_code} 5000 1234`}
              className={INPUT}
            />
          </InputGroup>
        </AuthField>

        <SubmitBtn loading={isSubmitting}>{t("merchant.submit")}</SubmitBtn>
      </form>
    </>
  );
}

// The signed-in user's primary phone, to prefill the merchant form
function primaryPhone(phones: UserPhone[] | undefined) {
  return (phones?.find((p) => p.is_primary) ?? phones?.[0])?.phone;
}
