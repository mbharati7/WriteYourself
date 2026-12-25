import { useEffect, useState } from "react";

import {
  Palette,
  Shuffle,
  Save,
  RotateCcw,
  X,
  LoaderCircle
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import { getSession } from "../services/api";

import {
  getMyAvatar,
  saveMyAvatar,
  removeMyAvatar
} from "../services/avatarService";

import {
  AVATAR_OPTIONS,
  HOBBY_ICONS,
  createDefaultAvatar
} from "../utils/avatarOptions";

import AvatarPreview from "./AvatarPreview";

import "./AvatarStudio.css";


const STYLE_LABELS = {

  "toon-head": "Toon Head",

  avataaars: "Classic",

  adventurer: "Illustrated"

};


function formatLabel(value) {

  return value.replaceAll("_", " ")
    .replace(/\b\w/g, letter =>
      letter.toUpperCase()
    );

}


function randomItem(items) {

  return items[
    Math.floor(Math.random() * items.length)
  ];

}


function normalizeStyle(configuration) {

  if (configuration.style === "adventurer") {

    return {

      ...configuration,

      hair_style:
        configuration.hair_style === "short"
          ? "short"
          : "long",

      accessory:
        configuration.accessory === "none"
          ? "none"
          : "glasses"

    };

  }

  if (configuration.style === "toon-head") {

    return {

      ...configuration,

      hair_style: [
        "short", "long", "wavy", "bun"
      ].includes(configuration.hair_style)
        ? configuration.hair_style
        : "long",

      accessory: "none"

    };

  }

  return configuration;

}


function AvatarStudio({
  onClose,
  onAvatarChange
}) {

  const { user, token } = useAuth();

  const userId = user?.id;

  const [configuration, setConfiguration] =
    useState(createDefaultAvatar);

  const [loading, setLoading] = useState(true);

  const [busy, setBusy] = useState(false);

  const [hasSavedAvatar, setHasSavedAvatar] =
    useState(false);

  const [loadError, setLoadError] = useState("");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [reloadKey, setReloadKey] = useState(0);


  useEffect(() => {

    let cancelled = false;

    async function loadAvatar() {

      setLoading(true);

      setLoadError("");

      try {

        const session = getSession();

        if (
          !session?.token ||
          session.user?.id !== userId
        ) {

          throw new Error(
            "Please sign in again."
          );

        }

        const savedAvatar = await getMyAvatar(
          session.token
        );

        if (cancelled) return;

        if (savedAvatar?.configuration) {

          setConfiguration(
            normalizeStyle(
              savedAvatar.configuration
            )
          );

          setHasSavedAvatar(true);

        } else {

          setConfiguration(
            createDefaultAvatar()
          );

          setHasSavedAvatar(false);

        }

      } catch (err) {

        if (!cancelled) {

          setLoadError(err.message);

        }

      } finally {

        if (!cancelled) {

          setLoading(false);

        }

      }

    }

    if (userId) {
      loadAvatar();
    }

    return () => {
      cancelled = true;
    };

  }, [userId, reloadKey]);


  const isClassic =
    configuration.style === "avataaars";

  const isToonHead =
    configuration.style === "toon-head";


  function updateOption(field, value) {

    setConfiguration(previous =>

      normalizeStyle({
        ...previous,
        [field]: value
      })

    );

    setError("");

    setSuccess("");

  }


  function randomizeAvatar() {

    setConfiguration(previous =>

      normalizeStyle({

        ...previous,

        seed: createDefaultAvatar().seed,

        hair_style: randomItem(
          AVATAR_OPTIONS.hair_style
        ),

        hair_color: randomItem(
          AVATAR_OPTIONS.hair_color
        ),

        skin_tone: randomItem(
          AVATAR_OPTIONS.skin_tone
        ),

        expression: randomItem(
          AVATAR_OPTIONS.expression
        ),

        accessory: randomItem(
          AVATAR_OPTIONS.accessory
        ),

        outfit: randomItem(
          AVATAR_OPTIONS.outfit
        ),

        outfit_color: randomItem(
          AVATAR_OPTIONS.outfit_color
        ),

        background: randomItem(
          AVATAR_OPTIONS.background
        )

      })

    );

    setError("");

    setSuccess("");

  }


  async function handleSave() {

    if (!token || busy) return;

    setBusy(true);

    setError("");

    setSuccess("");

    try {

      const saved = await saveMyAvatar(
        configuration,
        token
      );

      setConfiguration(saved.configuration);

      setHasSavedAvatar(true);

      setSuccess(
        "Your avatar has been saved!"
      );

      onAvatarChange?.(
        `/api/avatars/${saved.id}`
      );

    } catch (err) {

      setError(err.message);

    } finally {

      setBusy(false);

    }

  }


  async function handleRemove() {

    if (!token || busy) return;

    if (!window.confirm(
      "Return to your default profile initial?"
    )) return;

    setBusy(true);

    setError("");

    setSuccess("");

    try {

      await removeMyAvatar(token);

      setConfiguration(
        createDefaultAvatar()
      );

      setHasSavedAvatar(false);

      setSuccess(
        "Default profile avatar restored."
      );

      onAvatarChange?.(null);

    } catch (err) {

      setError(err.message);

    } finally {

      setBusy(false);

    }

  }


  function renderSelect(label, field, options) {

    return (

      <label className="avatar-field">

        <span>{label}</span>

        <select
          value={configuration[field]}
          disabled={busy}
          onChange={event =>
            updateOption(field, event.target.value)
          }
        >

          {options.map(option => (

            <option key={option} value={option}>

              {formatLabel(option)}

            </option>

          ))}

        </select>

      </label>

    );

  }


  return (

    <section
      className="avatar-studio"
      aria-labelledby="avatar-studio-title"
    >

      <header className="avatar-studio-header">

        <div>

          <h2 id="avatar-studio-title">

            <Palette size={23} />

            Avatar Studio

          </h2>

          <p>
            Express your personality,
            your interests and your style.
          </p>

        </div>

        {onClose && (

          <button
            type="button"
            className="avatar-close-button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close avatar studio"
          >

            <X size={21} />

          </button>

        )}

      </header>


      {loading ? (

        <div className="avatar-studio-loading">

          <LoaderCircle
            size={27}
            className="avatar-spinner"
          />

          <p>Loading your avatar...</p>

        </div>

      ) : loadError ? (

        <div className="avatar-studio-loading">

          <p role="alert">{loadError}</p>

          <button
            type="button"
            className="avatar-secondary-button"
            onClick={() =>
              setReloadKey(value => value + 1)
            }
          >

            Try again

          </button>

        </div>

      ) : (

        <>

          <div className="avatar-studio-layout">

            <div className="avatar-preview-panel">

              <AvatarPreview
                configuration={configuration}
                name={user?.name || ""}
                size={180}
              />

              <h3>{user?.name || "My Avatar"}</h3>

              <span className="avatar-hobby-label">

                {configuration.hobby === "none"
                  ? "Your creative identity"
                  : `${HOBBY_ICONS[configuration.hobby]} ${
                      formatLabel(configuration.hobby)
                    }`}

              </span>

              <button
                type="button"
                className="avatar-secondary-button"
                onClick={randomizeAvatar}
                disabled={busy}
              >

                <Shuffle size={16} />

                Randomize

              </button>

            </div>


            <div className="avatar-customization">

              <h3>Choose your style</h3>

              <div className="avatar-style-grid">

                {AVATAR_OPTIONS.style.map(style => (

                  <button
                    type="button"
                    key={style}
                    className={`avatar-style-option ${
                      configuration.style === style
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      updateOption("style", style)
                    }
                    disabled={busy}
                    aria-pressed={
                      configuration.style === style
                    }
                  >

                    <AvatarPreview
                      configuration={
                        normalizeStyle({
                          ...configuration,
                          style
                        })
                      }
                      size={68}
                      showHobby={false}
                    />

                    <span>{STYLE_LABELS[style]}</span>

                  </button>

                ))}

              </div>


              <h3>Customize appearance</h3>

              <div className="avatar-field-grid">

                {renderSelect(
                  "Hairstyle",
                  "hair_style",
                  isClassic
                    ? AVATAR_OPTIONS.hair_style
                    : isToonHead
                      ? ["short", "long", "wavy", "bun"]
                      : ["short", "long"]
                )}

                {renderSelect(
                  "Hair colour",
                  "hair_color",
                  AVATAR_OPTIONS.hair_color
                )}

                {renderSelect(
                  "Skin tone",
                  "skin_tone",
                  AVATAR_OPTIONS.skin_tone
                )}

                {!isToonHead && renderSelect(
                  "Accessories",
                  "accessory",
                  isClassic
                    ? AVATAR_OPTIONS.accessory
                    : ["none", "glasses"]
                )}

                {isClassic && (

                  <>

                    {renderSelect(
                      "Expression",
                      "expression",
                      AVATAR_OPTIONS.expression
                    )}

                    {renderSelect(
                      "Outfit",
                      "outfit",
                      AVATAR_OPTIONS.outfit
                    )}

                  </>

                )}

                {(isClassic || isToonHead) && renderSelect(
                  "Outfit colour",
                  "outfit_color",
                  AVATAR_OPTIONS.outfit_color
                )}

                {renderSelect(
                  "Background",
                  "background",
                  AVATAR_OPTIONS.background
                )}

              </div>


              <h3>What do you love?</h3>

              <div className="avatar-hobby-grid">

                {AVATAR_OPTIONS.hobby.map(hobby => (

                  <button
                    type="button"
                    key={hobby}
                    className={`avatar-hobby-option ${
                      configuration.hobby === hobby
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      updateOption("hobby", hobby)
                    }
                    disabled={busy}
                    aria-pressed={
                      configuration.hobby === hobby
                    }
                  >

                    <span>

                      {HOBBY_ICONS[hobby] || "—"}

                    </span>

                    {formatLabel(hobby)}

                  </button>

                ))}

              </div>

            </div>

          </div>


          {error && (

            <p
              className="avatar-error-message"
              role="alert"
            >

              {error}

            </p>

          )}


          {success && (

            <p
              className="avatar-success-message"
              role="status"
            >

              {success}

            </p>

          )}


          <footer className="avatar-studio-footer">

            <button
              type="button"
              className="avatar-secondary-button"
              onClick={handleRemove}
              disabled={busy || !hasSavedAvatar}
            >

              <RotateCcw size={16} />

              Use Default

            </button>


            <button
              type="button"
              className="avatar-save-button"
              onClick={handleSave}
              disabled={busy}
            >

              {busy ? (

                <LoaderCircle
                  size={18}
                  className="avatar-spinner"
                />

              ) : (

                <Save size={18} />

              )}

              {busy ? "Please wait..." : "Save Avatar"}

            </button>

          </footer>


          <p className="avatar-artwork-credit">

            Generated locally with DiceBear.

            {" "}

            <a
              href="https://www.dicebear.com/styles/toon-head/"
              target="_blank"
              rel="noreferrer"
            >

              ToonHead by Johan Melin

            </a>

            {" · "}

            <a
              href="https://www.dicebear.com/styles/adventurer/"
              target="_blank"
              rel="noreferrer"
            >

              Adventurer by Lisa Wischofsky

            </a>

            {" ("}

            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
            >

              CC BY 4.0

            </a>

            {") · "}

            <a
              href="https://www.dicebear.com/styles/avataaars/"
              target="_blank"
              rel="noreferrer"
            >

              Avataaars by Pablo Stanley

            </a>

            {" · Customized using avatar options."}

          </p>

        </>

      )}

    </section>

  );

}

export default AvatarStudio;