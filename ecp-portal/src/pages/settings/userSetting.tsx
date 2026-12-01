
import React from "react";
import { ECPGrid ,ECPBox,ECPSelect} from "ecp-design-system";
import {  useState } from 'react';

export type SystemSettingsTabHandle = {
  submit: () =>
    | { ok: true; data: { language: string; timezone: string } }
    | { ok: false };
};

export const SystemSettingsTab = React.forwardRef<
  SystemSettingsTabHandle,
   { disabled?: boolean }
>(({ disabled = false }, ref) => {

  //Used for later implementation
  //   const [isLanguageSelected, setIsLanguageSelected] = React.useState(false);
  // const [isTimezoneSelected, setIsTimezoneSelected] = React.useState(false);


   const [languageOpt] = useState<Array<{ label: string; value: any }>>([
        { label: 'English', value: 'en' },
        { label: 'French', value: 'fr' }
    ]);

    const [timeZoneOpt] = useState<Array<{ label: string; value: any }>>([
      { label: 'UTC', value: 'utc' },
        { label: '(UTC +05:30) India Standard Time (IST) – Chennai, Kolkata, Mumbai, New Delhi', value: 'ist' },
        { label: '(UTC +05:30) Sri Lanka Standard Time – Sri Jayawardenepura', value: 'slst' }
    ]);
          

  const [form, setForm] = React.useState({
    language: "en",
    timezone: "utc"
  });

  React.useImperativeHandle(ref, () => ({
    submit: () => ({ ok: true, data: form })
  }));


  return (
    <ECPBox>
      <ECPGrid container spacing={2}>
        <ECPGrid size={10}>

          <ECPSelect
            fullWidth
            variant='outlined'
            label="Language"
            size="small"
            required
            //disabled={disabled || isLanguageSelected }
            disabled={disabled }
            value={form.language}
            placeholder="Language"
            options={languageOpt || []}
            onSelect={(value: string) => {
              // setForm((s) => ({ ...s, language: value }));
              // setIsLanguageSelected(true);
              if (!disabled) {
                setForm((s) => ({ ...s, language: value }));
                //alert(`Language changed to: ${languageOpt.find(opt => opt.value === value)?.label}`);
              }
            }}
            />

        </ECPGrid>

        <ECPGrid size={10}>

          <ECPSelect
            fullWidth
            variant='outlined'
            label="Timezone"
            size="small"
            required
            value={form.timezone}
            //disabled={disabled  || isTimezoneSelected}
            disabled={disabled }
            placeholder="Timezone"
            options={timeZoneOpt || []}
            onSelect={(value: string) => {
              // setForm((s) => ({ ...s, timezone: value }));
              // setIsTimezoneSelected(true);

              if (!disabled) {
                setForm((s) => ({ ...s, timezone: value }));
                //alert(`Timezone changed to: ${timeZoneOpt.find(opt => opt.value === value)?.label}`);
              }
            }}   
            />
          
        </ECPGrid>
      </ECPGrid>
    </ECPBox>
  );
});

SystemSettingsTab.displayName = "SystemSettingsTab";