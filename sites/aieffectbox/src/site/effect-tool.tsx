import {
  CHILD_NAME_LIMIT,
  childFirstName,
  childFirstNames,
  type Effect,
  MAX_CHILD_NAMES,
  santaGreeting,
} from './effect-draft';
import { PhotoPreview } from './photo-preview';
import { JobStarted, useStudio } from './studio';

const nameFields = Array.from({ length: MAX_CHILD_NAMES }, (_, index) => `santa-first-name-${index + 1}`);
export function EffectTool({ effect, available }: { effect: Effect; available: boolean }) {
  const {
    fields: nameInputs,
    setFields: setNameInputs,
    tier,
    setTier,
    photos,
    pick,
    processing,
    busy,
    frozen,
    controls,
    job,
    reset,
    consent,
    setConsent,
  } = useStudio(
    effect,
    nameFields.map(() => ''),
  );
  const firstNames = childFirstNames(nameInputs.filter((name) => name.trim()));
  if (job) return <JobStarted job={job} reset={reset} />;
  return (
    <>
      <PhotoPreview
        {...effect.photoInput}
        file={photos[0]}
        onProcessing={(pending) => processing(0, pending)}
        onPhoto={(file) => {
          pick(0, file);
        }}
        disabled={frozen}
      />
      {effect.namedGreeting && !job && (
        <div className="santa-greeting">
          {nameFields.map((id, index) => {
            const value = nameInputs[index] ?? '';
            const invalid = !!value.trim() && !childFirstName(value);
            const errId = `${id}-err`;
            return (
              <div className="santa-name-field" key={id}>
                <label htmlFor={id}>
                  {index === 0
                    ? 'Child’s first name (required)'
                    : `Child ${index + 1}’s first name (optional)`}
                </label>
                <input
                  id={id}
                  type="text"
                  autoComplete="off"
                  required={index === 0}
                  aria-required={index === 0}
                  maxLength={CHILD_NAME_LIMIT}
                  value={value}
                  disabled={frozen}
                  placeholder={index === 0 ? 'e.g. Maya' : index === 1 ? 'e.g. Liam' : 'e.g. Zoë'}
                  aria-describedby={invalid ? `${errId} santa-name-help` : 'santa-name-help'}
                  aria-invalid={invalid}
                  onChange={(event) => {
                    const name = event.target.value;
                    setNameInputs((names) => names.map((current, slot) => (slot === index ? name : current)));
                  }}
                />
                {invalid && (
                  <p id={errId} className="field-error" role="alert">
                    Use 1–2 words of letters only, up to {CHILD_NAME_LIMIT} characters.
                  </p>
                )}
              </div>
            );
          })}
          <p id="santa-name-help" className="greeting-preview">
            {firstNames
              ? `Santa’s line: “${santaGreeting(firstNames)}”`
              : 'Enter up to three first names (1–2 words each). Santa’s greeting is spoken in English.'}
          </p>
        </div>
      )}
      {tier && (
        <p className="spec-bar">
          <span>{tier.seconds} seconds</span>
          <span>·</span>
          <span>{tier.credits} credits</span>
          <span>·</span>
          <span>{effect.namedGreeting ? 'Spoken English audio' : '720 × 1280 MP4'}</span>
        </p>
      )}
      {effect.tiers.length > 1 && (
        <label>
          Video option
          <select disabled={frozen} value={tier.id} onChange={(event) => setTier(event.target.value)}>
            {effect.tiers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {available ? (
        <>
          <label className="consent">
            <input
              type="checkbox"
              disabled={busy}
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
            />
            <span>
              {effect.namedGreeting
                ? 'I have permission to use this room photo and these first names. They are sent to the video provider when I generate.'
                : 'I have permission to use this photo, including parent or guardian permission for a child’s photo.'}
            </span>
          </label>
          {controls(
            !!photos[0] && (!effect.namedGreeting || !!(nameInputs[0]?.trim() && firstNames)),
            effect.namedGreeting ? { firstNames } : {},
            effect.namedGreeting
              ? 'Choose a room photo and enter at least one valid first name.'
              : 'Choose a portrait.',
          )}
        </>
      ) : (
        <p className="preview-notice">
          {effect.namedGreeting
            ? 'Preview mode: check your room photo and spoken greeting line on this device. Video generation opens once verified samples are published.'
            : 'Preview mode: check your portrait framing on this device. Video generation opens once verified samples are published.'}
        </p>
      )}
    </>
  );
}
