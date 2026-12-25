import { useMemo } from "react";

import { UserRound } from "lucide-react";

import { renderAvatar } from "../utils/avatarRenderer";

import { HOBBY_ICONS } from "../utils/avatarOptions";

import "./AvatarPreview.css";


function AvatarPreview({
  configuration = null,
  name = "",
  size = 48,
  showHobby = true
}) {

  const avatarImage = useMemo(() => {

    if (!configuration) {
      return null;
    }

    try {

      return renderAvatar(configuration);

    } catch (error) {

      console.error(
        "Unable to render avatar:",
        error
      );

      return null;

    }

  }, [configuration]);


  const hobby = configuration?.hobby;

  const hobbyIcon = HOBBY_ICONS[hobby];

  const initial = name.trim()
    .charAt(0)
    .toUpperCase();


  return (

    <div
      className="wy-avatar"
      style={{
        "--avatar-size": `${size}px`
      }}
      role="img"
      aria-label={
        name
          ? `${name}'s avatar`
          : "Cartoon avatar"
      }
    >

      {avatarImage ? (

        <img
          className="wy-avatar-image"
          src={avatarImage}
          alt=""
        />

      ) : (

        <div className="wy-avatar-fallback">

          {initial || (
            <UserRound size={size * 0.45} />
          )}

        </div>

      )}

      {avatarImage && showHobby && hobbyIcon && (

        <span
          className="wy-avatar-hobby"
          title={hobby}
        >
          {hobbyIcon}
        </span>

      )}

    </div>

  );

}

export default AvatarPreview;