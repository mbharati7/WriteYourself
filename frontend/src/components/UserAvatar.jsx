import { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";

import {
  getSession,
  apiRequest
} from "../services/api";

import { getAvatar } from "../services/avatarService";

import AvatarPreview from "./AvatarPreview";


const pendingRequests = new Map();

const uuidPattern =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;


function UserAvatar({
  name = "",
  avatarUrl = null,
  ownerId = null,
  size = 48,
  showHobby = true
}) {

  const { user } = useAuth();

  const viewerId = user?.id;

  const isOwnAvatar = Boolean(
    ownerId && ownerId === viewerId
  );

  const effectiveUrl = isOwnAvatar
    ? user?.avatar_url
    : avatarUrl;

  const validOwnerId = (
    typeof ownerId === "string" &&
    uuidPattern.test(ownerId) &&
    !isOwnAvatar
  )
    ? ownerId
    : null;

  const lookupKey = effectiveUrl || (
    validOwnerId
      ? `/api/avatars/by-user/${validOwnerId}`
      : null
  );

  const [result, setResult] = useState(null);


  useEffect(() => {

    let cancelled = false;

    async function loadAvatar() {

      if (!lookupKey || !viewerId) return;

      const session = getSession();

      if (
        !session?.token ||
        session.user?.id !== viewerId
      ) return;

      const requestKey =
        `${viewerId}:${lookupKey}`;

      try {

        let request = pendingRequests.get(
          requestKey
        );

        if (!request) {

          request = Promise.resolve().then(() =>

            effectiveUrl

              ? getAvatar(
                  effectiveUrl,
                  session.token
                )

              : apiRequest(lookupKey, {

                  method: "GET",

                  token: session.token

                })

          );

          pendingRequests.set(
            requestKey,
            request
          );

          const clearRequest = () => {

            if (
              pendingRequests.get(requestKey)
              === request
            ) {

              pendingRequests.delete(requestKey);

            }

          };

          request.then(clearRequest, clearRequest);

        }

        const response = await request;

        if (!cancelled) {

          setResult({

            viewerId,

            lookupKey,

            configuration:
              response?.configuration ?? null

          });

        }

      } catch (error) {

        if (!cancelled) {

          console.error(
            "Unable to load avatar:",
            error.message
          );

          setResult({

            viewerId,

            lookupKey,

            configuration: null

          });

        }

      }

    }

    loadAvatar();

    return () => {
      cancelled = true;
    };

  }, [viewerId, lookupKey, effectiveUrl]);


  const configuration = (
    lookupKey &&
    result?.lookupKey === lookupKey &&
    result?.viewerId === viewerId
  )
    ? result.configuration
    : null;


  return (

    <AvatarPreview
      name={name}
      configuration={configuration}
      size={size}
      showHobby={showHobby}
    />

  );

}

export default UserAvatar;