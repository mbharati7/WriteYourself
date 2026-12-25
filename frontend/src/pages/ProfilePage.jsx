import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  UserRound,
  Users,
  UserCheck,
  BookOpen,
  FileText,
  Bookmark,
  HeartHandshake,
  Pencil,
  Mail,
  CalendarDays,
  Save,
  CheckCircle2,
  ArrowRight,
  Palette
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useJournals } from "../context/JournalContext";

import { getProfile } from "../services/profileService";
import { getSession } from "../services/api";

import UserAvatar from "../components/UserAvatar";
import AvatarStudio from "../components/AvatarStudio";
import ChangePassword from "../components/ChangePassword";

import "./Profile.css";
import "./ProfileAvatar.css";


function ProfilePage() {

  const {
    user,
    updateUserProfile,
    updateUserAvatar
  } = useAuth();

  const userId = user?.id;

  const {
    myJournals,
    journals,
    reloadJournals
  } = useJournals();

  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showAvatarStudio, setShowAvatarStudio] =
    useState(false);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);


  useEffect(() => {

    let cancelled = false;

    async function loadProfile() {

      const session = getSession();

      if (
        !session?.token ||
        session.user?.id !== userId
      ) return;

      setLoading(true);
      setError("");

      try {

        const response = await getProfile(
          session.token
        );

        if (!cancelled) {
          setProfile(response);
        }

      } catch (error) {

        if (!cancelled) {
          setError(
            error.message ||
            "Unable to load your profile."
          );
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };

  }, [userId, refreshKey]);


  function startEditing() {

    setName(profile.name);
    setBio(profile.bio || "");
    setShowAvatarStudio(false);
    setEditing(true);
    setError("");
    setMessage("");
  }


  function cancelEditing() {

    setEditing(false);
    setError("");
  }


  function openAvatarStudio() {

    setEditing(false);
    setShowAvatarStudio(true);
    setError("");
    setMessage("");
  }


  function handleAvatarChange(avatarUrl) {

    const updated = updateUserAvatar(avatarUrl);

    if (!updated) return;

    setProfile((previous) => {

      if (!previous) return previous;

      return {
        ...previous,
        avatar_url: avatarUrl
      };

    });
  }


  async function handleSave(event) {

    event.preventDefault();

    if (name.trim().length < 2) {

      setError(
        "Your name must contain at least two characters."
      );

      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {

      const previousName = profile.name;

      const updatedProfile = await updateUserProfile({
        name: name.trim(),
        bio: bio.trim() || null
      });

      setProfile(updatedProfile);
      setEditing(false);

      setMessage(
        "Your profile has been updated successfully."
      );

      if (updatedProfile.name !== previousName) {
        reloadJournals();
      }

    } catch (error) {

      setError(
        error.message ||
        "Unable to update your profile."
      );

    } finally {

      setSaving(false);

    }
  }


  const publishedCount = myJournals.filter(
    (journal) => journal.status === "published"
  ).length;


  const draftCount = myJournals.filter(
    (journal) => journal.status === "draft"
  ).length;


  const bookmarkCount = journals.filter(
    (journal) =>
      journal.isBookmarked &&
      journal.visibility === "public" &&
      journal.status === "published"
  ).length;


  if (loading) {

    return (
      <div className="wy-profile profile-state">
        Loading your profile...
      </div>
    );

  }


  if (!profile) {

    return (
      <div className="wy-profile profile-state">

        <p>
          {error || "Profile unavailable."}
        </p>

        <button
          className="profile-primary-btn"
          onClick={() =>
            setRefreshKey(
              (previous) => previous + 1
            )
          }
        >
          Try again
        </button>

      </div>
    );

  }


  const stats = [
    {
      label: "Followers",
      value: profile.followers_count,
      icon: Users
    },
    {
      label: "Following",
      value: profile.following_count,
      icon: UserCheck
    },
    {
      label: "Close Friends",
      value: profile.close_friends_count,
      icon: HeartHandshake,
      link: "/explore/close-friends"
    },
    {
      label: "Published",
      value: publishedCount,
      icon: BookOpen,
      link: "/journals"
    },
    {
      label: "Drafts",
      value: draftCount,
      icon: FileText,
      link: "/journals"
    },
    {
      label: "Bookmarks",
      value: bookmarkCount,
      icon: Bookmark,
      link: "/bookmarks"
    }
  ];


  return (

    <section className="wy-profile">

      {/* Profile Hero */}

      <div className="profile-hero">

        <div className="profile-cover" />

        <div className="profile-hero-body">

          <div className="profile-main-avatar profile-avatar-custom">

            <UserAvatar
              name={profile.name}
              avatarUrl={profile.avatar_url}
              size={96}
            />

          </div>

          <div className="profile-heading-row">

            <div>

              <h1>{profile.name}</h1>

              <span className="profile-member-label">

                <CalendarDays size={15} />

                Member since{" "}

                {new Date(
                  profile.created_at
                ).toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric"
                })}

              </span>

            </div>

            <div className="profile-heading-actions">

              {!editing && !showAvatarStudio && (

                <>

                  <button
                    type="button"
                    className="profile-outline-btn"
                    onClick={startEditing}
                  >
                    <Pencil size={17} />
                    Edit Profile
                  </button>

                  <button
                    type="button"
                    className="profile-avatar-button"
                    onClick={openAvatarStudio}
                  >
                    <Palette size={17} />
                    Customize Avatar
                  </button>

                </>

              )}

            </div>

          </div>

          <p className="profile-bio">

            {profile.bio ||
              "Add a bio and tell the community a little about yourself."}

          </p>

        </div>

      </div>


      {/* Avatar Studio */}

      {showAvatarStudio && (

        <div className="profile-avatar-studio-container">

          <AvatarStudio
            onClose={() =>
              setShowAvatarStudio(false)
            }
            onAvatarChange={handleAvatarChange}
          />

        </div>

      )}


      {/* Status Messages */}

      {message && (

        <div
          className="profile-success"
          role="status"
        >
          <CheckCircle2 size={19} />
          {message}
        </div>

      )}

      {error && (

        <div
          className="profile-error"
          role="alert"
        >
          {error}
        </div>

      )}


      {/* Edit Profile */}

      {editing && (

        <form
          className="profile-edit-form"
          onSubmit={handleSave}
        >

          <h2>Edit your profile</h2>

          <div className="profile-form-group">

            <label htmlFor="profile-name">
              Display name
            </label>

            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              maxLength={100}
              minLength={2}
              required
              disabled={saving}
            />

          </div>

          <div className="profile-form-group">

            <label htmlFor="profile-bio">
              Bio
            </label>

            <textarea
              id="profile-bio"
              value={bio}
              onChange={(event) =>
                setBio(event.target.value)
              }
              placeholder="Share a little about yourself..."
              rows={5}
              maxLength={500}
              disabled={saving}
            />

            <span className="profile-character-count">
              {bio.length}/500
            </span>

          </div>

          <div className="profile-form-actions">

            <button
              type="button"
              className="profile-outline-btn"
              onClick={cancelEditing}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="profile-primary-btn"
              disabled={saving}
            >

              <Save size={17} />

              {saving
                ? "Saving..."
                : "Save Changes"}

            </button>

          </div>

        </form>

      )}


      {/* Profile Statistics */}

      <div className="profile-section">

        <h2>Your writing journey</h2>

        <div className="profile-stats-grid">

          {stats.map(
            ({
              label,
              value,
              icon: Icon,
              link
            }) => {

              const content = (

                <>

                  <div className="profile-stat-icon">
                    <Icon size={22} />
                  </div>

                  <strong>{value}</strong>
                  <span>{label}</span>

                </>

              );

              return link ? (

                <Link
                  to={link}
                  className="profile-stat-card"
                  key={label}
                >
                  {content}
                </Link>

              ) : (

                <div
                  className="profile-stat-card"
                  key={label}
                >
                  {content}
                </div>

              );

            }
          )}

        </div>

      </div>


      {/* Account Information */}

      <div className="profile-section">

        <h2>Account information</h2>

        <div className="profile-information-card">

          <div className="profile-info-row">

            <UserRound size={21} />

            <div>

              <span>Display name</span>

              <strong>{profile.name}</strong>

            </div>

          </div>

          <div className="profile-info-row">

            <Mail size={21} />

            <div>

              <span>Email address</span>

              <strong>
                {profile.email || user?.email}
              </strong>

            </div>

          </div>

          <div className="profile-info-row">

            <CalendarDays size={21} />

            <div>

              <span>Joined WriteYourself</span>

              <strong>

                {new Date(
                  profile.created_at
                ).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric"
                })}

              </strong>

            </div>

          </div>

        </div>

      </div>


      {/* Account Security — NEW */}

      <ChangePassword />


      {/* Close Friends Management */}

      <Link
        to="/explore/close-friends"
        className="profile-circle-link"
      >

        <HeartHandshake size={24} />

        <div>

          <strong>Manage Close Friends</strong>

          <span>
            Choose who can view your restricted
            writings.
          </span>

        </div>

        <ArrowRight size={20} />

      </Link>

    </section>

  );

}

export default ProfilePage;