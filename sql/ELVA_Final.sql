-- ELVA Group 3 | Unified schema | MySQL 8.4 and MariaDB
-- Import this file ONCE from the phpMyAdmin server home page.
-- It creates a NEW database. Do not import another ELVA schema into it.
-- If elva_team already exists, stop. For a separate installation change
-- the name in BOTH statements below before importing into a new database.
-- No demo users, passwords or payment credentials are included.
CREATE DATABASE elva_team CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE elva_team;
SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci;
SET SESSION time_zone = '+01:00';

-- Support for PHP
-- Use this database with PDO, utf8mb4 and the same local time zone (Algiers).
-- Use AccountID from the login session. CoachID is a separate identifier.
-- Do not supply generated columns in inserts. Create profile and settings
-- rows in the same transaction as the account, according to its role.
-- Store passwords using PHP password_hash and use password_verify at login.

-- 01  Accounts and authentication. Email is required. Username can be assigned later.
CREATE TABLE `ACCOUNT` (
  `AccountID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `Role` VARCHAR(10) NOT NULL,
  `Email` VARCHAR(254) NOT NULL,
  `Username` VARCHAR(191) NULL,
  `PasswordHash` VARCHAR(255) CHARACTER SET ascii NOT NULL,
  `FirstName` VARCHAR(127) NOT NULL,
  `LastName` VARCHAR(127) NOT NULL,
  `Phone` VARCHAR(25) NULL,
  `Address` VARCHAR(255) NULL,
  `City` VARCHAR(254) NULL,
  `Status` ENUM('active','suspended','deleted') NOT NULL DEFAULT 'active',
  `TermsAcceptedAt` DATETIME NULL,
  `PasswordChangedAt` DATETIME NULL,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `DeletedAt` DATETIME NULL,
  PRIMARY KEY (`AccountID`),
  UNIQUE KEY uq_account_role (`AccountID`,`Role`),
  UNIQUE KEY uq_email (`Email`),
  UNIQUE KEY uq_username (`Username`),
  KEY ix_registrations (`CreatedAt`),
  KEY ix_accounts_admin (`Role`,`Status`,`CreatedAt`),
  CHECK (`Role` IN ('client','coach','admin')),
  CHECK (CHAR_LENGTH(TRIM(`Email`)) > 0 AND (`Username` IS NULL OR CHAR_LENGTH(TRIM(`Username`)) > 0)),
  CHECK (CHAR_LENGTH(`PasswordHash`) > 0),
  CHECK ((`Status`='deleted') = (`DeletedAt` IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Purpose distinguishes reset links from remember-me tokens. Store a digest only.
CREATE TABLE `PASSWORD_RESET` (
  `ResetID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `AccountID` INT UNSIGNED NOT NULL,
  `Purpose` ENUM('password_reset','remember_me') NOT NULL,
  `TokenHash` BINARY(32) NOT NULL,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ExpiresAt` DATETIME NOT NULL,
  `UsedAt` DATETIME NULL,
  PRIMARY KEY (`ResetID`),
  UNIQUE KEY uq_token_hash (`TokenHash`),
  KEY ix_tokens (`AccountID`,`Purpose`,`ExpiresAt`),
  FOREIGN KEY (`AccountID`) REFERENCES `ACCOUNT` (`AccountID`) ON DELETE CASCADE,
  CHECK (`ExpiresAt` > `CreatedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `ADMIN` (
  `AccountID` INT UNSIGNED NOT NULL,
  `Role` VARCHAR(10) NOT NULL DEFAULT 'admin',
  PRIMARY KEY (`AccountID`),
  FOREIGN KEY (`AccountID`,`Role`) REFERENCES `ACCOUNT` (`AccountID`,`Role`),
  CHECK (`Role`='admin')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- BMI uses HeightCm and WeightKg here. Map signup medium to intermediate.
-- Store 1 through 7 training days. The existing profile API currently accepts 2 through 6.
CREATE TABLE `CLIENT_PROFILE` (
  `AccountID` INT UNSIGNED NOT NULL,
  `Role` VARCHAR(10) NOT NULL DEFAULT 'client',
  `BirthDate` DATE NULL,
  `Gender` ENUM('female','male') NULL,
  `HeightCm` DECIMAL(5,2) NULL,
  `WeightKg` DECIMAL(5,2) NULL,
  `TargetWeightKg` DECIMAL(5,2) NULL,
  `Goal` ENUM('lose_weight','build_muscle','stay_fit','endurance','improve_mobility') NULL,
  `FitnessLevel` ENUM('beginner','intermediate','advanced') NULL,
  `TrainingDays` TINYINT UNSIGNED NULL,
  `Equipment` ENUM('home','gym','none') NULL,
  `Injuries` TEXT NULL,
  PRIMARY KEY (`AccountID`),
  FOREIGN KEY (`AccountID`,`Role`) REFERENCES `ACCOUNT` (`AccountID`,`Role`),
  CHECK (`Role`='client'),
  CHECK (`HeightCm` BETWEEN 100 AND 250),
  CHECK (`WeightKg` BETWEEN 30 AND 300),
  CHECK (`TargetWeightKg` BETWEEN 30 AND 300),
  CHECK (`TrainingDays` BETWEEN 1 AND 7)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `ACCOUNT_SETTINGS` (
  `AccountID` INT UNSIGNED NOT NULL,
  `ProfilePhoto` VARCHAR(255) NULL,
  `Units` ENUM('metric','imperial') NOT NULL DEFAULT 'metric',
  `Language` ENUM('ar','fr','en') NOT NULL DEFAULT 'en',
  `NotifyWorkout` TINYINT NOT NULL DEFAULT 0,
  `NotifyWater` TINYINT NOT NULL DEFAULT 0,
  `NotifyCoach` TINYINT NOT NULL DEFAULT 0,
  `NotifyShop` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`AccountID`),
  FOREIGN KEY (`AccountID`) REFERENCES `ACCOUNT` (`AccountID`) ON DELETE CASCADE,
  CHECK (`NotifyWorkout` IN (0,1) AND `NotifyWater` IN (0,1) AND `NotifyCoach` IN (0,1) AND `NotifyShop` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 02  Coach profiles, applications and availability. Weekday 0 is Sunday.
CREATE TABLE `CATEGORY` (
  `CategoryID` SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `Name` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`CategoryID`),
  UNIQUE KEY uq_category_name (`Name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CategoryID is the coach directory filter. Offers have a separate activity category.
-- Use COACH_LANGUAGE for individual languages. Keep the submitted list in COACH_APPLICATION.
CREATE TABLE `COACH` (
  `CoachID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `AccountID` INT UNSIGNED NOT NULL,
  `Role` VARCHAR(10) NOT NULL DEFAULT 'coach',
  `CategoryID` SMALLINT UNSIGNED NULL,
  `Specialty` VARCHAR(120) NOT NULL,
  `ExperienceYears` TINYINT UNSIGNED NOT NULL,
  `Bio` TEXT NOT NULL,
  `Quote` VARCHAR(500) NULL,
  `WorkLink` VARCHAR(2048) NOT NULL,
  `Reference` TEXT NULL,
  `PricePerSession` DECIMAL(10,2) NOT NULL,
  `Verification` ENUM('unverified','active','revoked') NOT NULL DEFAULT 'unverified',
  `VerifiedAt` DATETIME NULL,
  `LiveSince` DATETIME NULL,
  `DayOff` TINYINT UNSIGNED NULL COMMENT '0 Sun through 6 Sat',
  PRIMARY KEY (`CoachID`),
  UNIQUE KEY uq_coach_account (`AccountID`),
  KEY ix_coach_directory (`Verification`,`CategoryID`,`PricePerSession`),
  FOREIGN KEY (`AccountID`,`Role`) REFERENCES `ACCOUNT` (`AccountID`,`Role`),
  FOREIGN KEY (`CategoryID`) REFERENCES `CATEGORY` (`CategoryID`),
  CHECK (`Role`='coach'),
  CHECK (`ExperienceYears` <= 60),
  CHECK (`PricePerSession` BETWEEN 500 AND 100000 AND `PricePerSession`=FLOOR(`PricePerSession`)),
  CHECK (`DayOff` BETWEEN 0 AND 6),
  CHECK (`Verification` <> 'active' OR `VerifiedAt` IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `COACH_LANGUAGE` (
  `CoachID` INT UNSIGNED NOT NULL,
  `LanguageName` VARCHAR(80) NOT NULL,
  PRIMARY KEY (`CoachID`,`LanguageName`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `COACH_LABEL` (
  `CoachID` INT UNSIGNED NOT NULL,
  `Kind` ENUM('specialty','tag','certification') NOT NULL,
  `Label` VARCHAR(190) NOT NULL,
  PRIMARY KEY (`CoachID`,`Kind`,`Label`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- The demo shows the last four digits only. Do not save the full account number.
CREATE TABLE `COACH_SETTING` (
  `CoachID` INT UNSIGNED NOT NULL,
  `Paused` TINYINT NOT NULL DEFAULT 0,
  `NotifyBooking` TINYINT NOT NULL DEFAULT 1,
  `NotifyReminder` TINYINT NOT NULL DEFAULT 1,
  `NotifyPayout` TINYINT NOT NULL DEFAULT 1,
  `NotifyNews` TINYINT NOT NULL DEFAULT 0,
  `PayoutMethod` ENUM('CCP','Baridi Mob') NULL,
  `PayoutHolder` VARCHAR(255) NULL,
  `PayoutLast4` VARCHAR(4) CHARACTER SET ascii NULL,
  PRIMARY KEY (`CoachID`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`) ON DELETE CASCADE,
  CHECK (`Paused` IN (0,1) AND `NotifyBooking` IN (0,1) AND `NotifyReminder` IN (0,1)
         AND `NotifyPayout` IN (0,1) AND `NotifyNews` IN (0,1)),
  CHECK ((`PayoutMethod` IS NULL AND `PayoutHolder` IS NULL AND `PayoutLast4` IS NULL)
      OR (`PayoutMethod` IS NOT NULL AND `PayoutHolder` IS NOT NULL AND `PayoutLast4` IS NOT NULL
          AND CHAR_LENGTH(TRIM(`PayoutHolder`)) > 0 AND `PayoutLast4` REGEXP '^[0-9]{4}$'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `COACH_APPLICATION` (
  `ApplicationID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `CoachID` INT UNSIGNED NOT NULL,
  `Specialty` VARCHAR(120) NOT NULL,
  `ExperienceYears` TINYINT UNSIGNED NOT NULL,
  `Languages` VARCHAR(500) NOT NULL,
  `PricePerSession` DECIMAL(10,2) NOT NULL,
  `Bio` TEXT NOT NULL,
  `WorkLink` VARCHAR(2048) NOT NULL,
  `Reference` TEXT NULL,
  `AuthenticityConfirmedAt` DATETIME NOT NULL,
  `SubmittedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Status` ENUM('pending','info','approved','rejected') NOT NULL DEFAULT 'pending',
  `ReviewedBy` INT UNSIGNED NULL,
  `ReviewedAt` DATETIME NULL,
  `Reason` TEXT NULL,
  `OpenCoachID` INT UNSIGNED GENERATED ALWAYS AS
    (CASE WHEN `Status` IN ('pending','info') THEN `CoachID` ELSE NULL END) STORED,
  PRIMARY KEY (`ApplicationID`),
  UNIQUE KEY uq_open_application (`OpenCoachID`),
  KEY ix_app_queue (`Status`,`SubmittedAt`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`),
  FOREIGN KEY (`ReviewedBy`) REFERENCES `ADMIN` (`AccountID`),
  CHECK (`ExperienceYears` <= 60),
  CHECK (`PricePerSession` BETWEEN 500 AND 100000 AND `PricePerSession`=FLOOR(`PricePerSession`)),
  CHECK (`Status`='pending' OR (`ReviewedBy` IS NOT NULL AND `ReviewedAt` IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Use protected file paths. Replace a document before saving its next revision.
CREATE TABLE `COACH_DOCUMENT` (
  `DocumentID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ApplicationID` INT UNSIGNED NOT NULL,
  `Kind` ENUM('certificate','id','video') NOT NULL,
  `Title` VARCHAR(255) NOT NULL,
  `FileName` VARCHAR(255) NOT NULL,
  `FilePath` VARCHAR(255) NOT NULL,
  `MimeType` VARCHAR(80) NOT NULL,
  `SizeBytes` INT UNSIGNED NOT NULL,
  `DurationSeconds` DECIMAL(6,3) NULL,
  `IsPrivate` TINYINT NOT NULL DEFAULT 1,
  `VerificationStatus` ENUM('pending','verified','rejected','replaced') NOT NULL DEFAULT 'pending',
  `Note` VARCHAR(500) NULL,
  `UploadedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ReviewedBy` INT UNSIGNED NULL,
  `ReviewedAt` DATETIME NULL,
  `CurrentKind` VARCHAR(16) GENERATED ALWAYS AS (CASE WHEN `VerificationStatus` <> 'replaced' THEN `Kind` END) STORED,
  PRIMARY KEY (`DocumentID`),
  UNIQUE KEY uq_document_storage (`FilePath`),
  UNIQUE KEY uq_current_document (`ApplicationID`,`CurrentKind`),
  FOREIGN KEY (`ApplicationID`) REFERENCES `COACH_APPLICATION` (`ApplicationID`),
  FOREIGN KEY (`ReviewedBy`) REFERENCES `ADMIN` (`AccountID`),
  CHECK (`IsPrivate` IN (0,1) AND (`Kind` <> 'id' OR `IsPrivate`=1)),
  CHECK (`SizeBytes` > 0 AND (
    (`Kind`='video' AND `SizeBytes` <= 52428800 AND `DurationSeconds` IS NOT NULL
     AND `DurationSeconds` BETWEEN 30 AND 60 AND `MimeType` IN ('video/mp4','video/quicktime','video/webm'))
    OR (`Kind` IN ('certificate','id') AND `SizeBytes` <= 10485760 AND `DurationSeconds` IS NULL
     AND `MimeType` IN ('application/pdf','image/jpeg','image/png'))))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `FAVORITE_COACH` (
  `ClientID` INT UNSIGNED NOT NULL,
  `CoachID` INT UNSIGNED NOT NULL,
  `AddedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ClientID`,`CoachID`),
  FOREIGN KEY (`ClientID`) REFERENCES `CLIENT_PROFILE` (`AccountID`) ON DELETE CASCADE,
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 03  Offer templates, calendar and appointments. Archive offers that have bookings.
CREATE TABLE `OFFER` (
  `OfferID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `CoachID` INT UNSIGNED NOT NULL,
  `Title` VARCHAR(255) NOT NULL,
  `CategoryID` SMALLINT UNSIGNED NOT NULL,
  `Level` ENUM('Beginner','All levels','Advanced') NOT NULL,
  `Description` TEXT NOT NULL,
  `Minutes` SMALLINT UNSIGNED NOT NULL,
  `Price` DECIMAL(10,2) NOT NULL,
  `Published` BOOLEAN NOT NULL DEFAULT 0,
  `ArchivedAt` DATETIME NULL,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`OfferID`),
  UNIQUE KEY uq_offer_owner (`OfferID`,`CoachID`),
  KEY ix_offers_coach (`CoachID`,`Published`,`Price`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`),
  FOREIGN KEY (`CategoryID`) REFERENCES `CATEGORY` (`CategoryID`),
  CHECK (`Published` IN (0,1) AND (`ArchivedAt` IS NULL OR `Published`=0)),
  CHECK (CHAR_LENGTH(TRIM(`Title`)) >= 3 AND CHAR_LENGTH(TRIM(`Description`)) >= 15),
  CHECK (`Minutes` IN (30,45,60,90)),
  CHECK (`Price` BETWEEN 500 AND 100000 AND `Price`=FLOOR(`Price`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OfferID may be NULL for the direct 60-minute booking flow. Check weekly overlaps in PHP.
CREATE TABLE `OFFER_SLOT` (
  `SlotID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `CoachID` INT UNSIGNED NOT NULL,
  `OfferID` INT UNSIGNED NULL,
  `Weekday` TINYINT UNSIGNED NOT NULL,
  `StartTime` TIME NOT NULL,
  PRIMARY KEY (`SlotID`),
  UNIQUE KEY uq_weekly_start (`CoachID`,`Weekday`,`StartTime`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`),
  FOREIGN KEY (`OfferID`,`CoachID`) REFERENCES `OFFER` (`OfferID`,`CoachID`),
  CHECK (`Weekday` <= 6),
  CHECK (`StartTime` BETWEEN '00:00:00' AND '23:59:59')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `AVAILABILITY_BLOCK` (
  `BlockID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `CoachID` INT UNSIGNED NOT NULL,
  `StartsAt` DATETIME NOT NULL,
  `EndsAt` DATETIME NOT NULL,
  `Reason` VARCHAR(255) NULL,
  PRIMARY KEY (`BlockID`),
  KEY ix_block_range (`CoachID`,`StartsAt`,`EndsAt`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`) ON DELETE CASCADE,
  CHECK (`EndsAt` > `StartsAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One appointment for both calendars. Keep Title, Price and Minutes at booking time.
-- A direct booking uses CoachID and a NULL OfferID. For an offer the owner must match.
-- Map booked to upcoming in the current client API. For a pending hold supply HoldUntil.
-- Before any booking, lock both ACCOUNT rows in ascending ID order in one transaction.
-- Expire old holds, check availability and reject overlaps for either participant when
-- old start < new end AND old end > new start. Unique keys handle identical starts.
-- For the team's 24-hour rule, PHP must enforce StartsAt >= NOW() + INTERVAL 24 HOUR
-- before a client cancellation. Save the actor AccountID and timestamp together.
CREATE TABLE `BOOKING` (
  `BookingID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ClientID` INT UNSIGNED NOT NULL,
  `CoachID` INT UNSIGNED NOT NULL,
  `OfferID` INT UNSIGNED NULL,
  `Title` VARCHAR(255) NOT NULL,
  `SessionDate` DATE NOT NULL,
  `StartTime` TIME NOT NULL,
  `StartsAt` DATETIME GENERATED ALWAYS AS (TIMESTAMP(`SessionDate`,`StartTime`)) STORED,
  `Minutes` SMALLINT UNSIGNED NOT NULL,
  `Price` DECIMAL(10,2) NOT NULL,
  `Discount` DECIMAL(10,2) NOT NULL DEFAULT 0,
  `FeePercent` DECIMAL(5,2) NOT NULL DEFAULT 15.00,
  `Total` DECIMAL(10,2) GENERATED ALWAYS AS (`Price`-`Discount`) STORED,
  `Status` ENUM('pending','booked','completed','cancelled','expired','not_held') NOT NULL DEFAULT 'pending',
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `HoldUntil` DATETIME NULL,
  `ConfirmedAt` DATETIME NULL,
  `CoachSeenAt` DATETIME NULL,
  `CancelledBy` INT UNSIGNED NULL,
  `CancelledAt` DATETIME NULL,
  `CancellationReason` VARCHAR(500) NULL,
  `SessionNote` VARCHAR(500) NULL COMMENT 'Shared summary only',
  `ActiveStart` DATETIME GENERATED ALWAYS AS
    (CASE WHEN `Status` IN ('cancelled','expired') THEN NULL ELSE `StartsAt` END) STORED,
  PRIMARY KEY (`BookingID`),
  UNIQUE KEY uq_coach_start (`CoachID`,`ActiveStart`),
  UNIQUE KEY uq_client_start (`ClientID`,`ActiveStart`),
  UNIQUE KEY uq_booking_status (`BookingID`,`Status`),
  KEY ix_client_sessions (`ClientID`,`Status`,`StartsAt`),
  KEY ix_coach_sessions (`CoachID`,`Status`,`StartsAt`),
  KEY ix_hold_deadline (`Status`,`HoldUntil`),
  FOREIGN KEY (`ClientID`) REFERENCES `CLIENT_PROFILE` (`AccountID`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`),
  FOREIGN KEY (`OfferID`,`CoachID`) REFERENCES `OFFER` (`OfferID`,`CoachID`),
  UNIQUE KEY uq_booking_total (`BookingID`,`Total`),
  UNIQUE KEY uq_booking_coach (`BookingID`,`CoachID`),
  FOREIGN KEY (`CancelledBy`) REFERENCES `ACCOUNT` (`AccountID`),
  CHECK (`StartTime` BETWEEN '00:00:00' AND '23:59:59'),
  CHECK (`Minutes` IN (30,45,60,90)),
  CHECK (`Price` BETWEEN 500 AND 100000 AND `Discount` >= 0 AND `Discount` <= `Price`),
  CHECK (`FeePercent` BETWEEN 0 AND 100),
  CHECK (`Status` <> 'pending' OR (`HoldUntil` IS NOT NULL AND `HoldUntil` > `CreatedAt` AND `HoldUntil` <= `StartsAt`)),
  CHECK ((`Status`='cancelled' AND `CancelledAt` IS NOT NULL AND `CancelledBy` IS NOT NULL)
      OR (`Status` <> 'cancelled' AND `CancelledAt` IS NULL AND `CancelledBy` IS NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One payment record per booking. Update it on retry. Amount must equal BOOKING.Total.
-- Use a payment reference only. Never store card numbers, security codes or OTPs.
CREATE TABLE `PAYMENT` (
  `PaymentID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `BookingID` INT UNSIGNED NOT NULL,
  `Amount` DECIMAL(10,2) NOT NULL,
  `Method` ENUM('Edahabia','BNA','Visa') NOT NULL,
  `ProviderRef` VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `Status` ENUM('pending','failed','paid','refunded') NOT NULL DEFAULT 'pending',
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `PaidAt` DATETIME NULL,
  `RefundedAt` DATETIME NULL,
  PRIMARY KEY (`PaymentID`),
  UNIQUE KEY uq_payment_booking (`BookingID`),
  UNIQUE KEY uq_provider_ref (`ProviderRef`),
  UNIQUE KEY uq_booking_payment_state (`BookingID`,`Status`),
  FOREIGN KEY (`BookingID`,`Amount`) REFERENCES `BOOKING` (`BookingID`,`Total`),
  CHECK ((`Status` IN ('paid','refunded')) = (`PaidAt` IS NOT NULL)),
  CHECK ((`Status`='refunded') = (`RefundedAt` IS NOT NULL)),
  CHECK (`RefundedAt` IS NULL OR `RefundedAt` >= `PaidAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Only paid, completed bookings qualify. Amount is calculated by PHP from the booking.
-- Use ROUND(Total * (100 - FeePercent) / 100, 2). The site currently uses 15 percent.
CREATE TABLE `PAYOUT` (
  `PayoutID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `BookingID` INT UNSIGNED NOT NULL,
  `CoachID` INT UNSIGNED NOT NULL,
  `PaymentStatus` ENUM('pending','failed','paid','refunded') NOT NULL DEFAULT 'paid',
  `BookingStatus` ENUM('pending','booked','completed','cancelled','expired','not_held') NOT NULL DEFAULT 'completed',
  `Amount` DECIMAL(10,2) NOT NULL,
  `Status` ENUM('pending','sent','failed') NOT NULL DEFAULT 'pending',
  `ProviderRef` VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NULL,
  `PayoutMethod` ENUM('CCP','Baridi Mob') NULL,
  `PayoutLast4` VARCHAR(4) CHARACTER SET ascii NULL,
  `RequestedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `SentAt` DATETIME NULL,
  PRIMARY KEY (`PayoutID`),
  UNIQUE KEY uq_payout_booking (`BookingID`),
  UNIQUE KEY uq_payout_ref (`ProviderRef`),
  KEY ix_coach_payout (`CoachID`,`Status`),
  FOREIGN KEY (`BookingID`,`CoachID`) REFERENCES `BOOKING` (`BookingID`,`CoachID`),
  FOREIGN KEY (`BookingID`,`BookingStatus`) REFERENCES `BOOKING` (`BookingID`,`Status`),
  FOREIGN KEY (`BookingID`,`PaymentStatus`) REFERENCES `PAYMENT` (`BookingID`,`Status`),
  CHECK (`PaymentStatus`='paid' AND `BookingStatus`='completed'),
  CHECK (`Amount` >= 0),
  CHECK ((`Status`='sent') = (`SentAt` IS NOT NULL)),
  CHECK (`PayoutLast4` IS NULL OR `PayoutLast4` REGEXP '^[0-9]{4}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `SESSION_ROOM` (
  `BookingID` INT UNSIGNED NOT NULL,
  `RoomKey` VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `OpenedAt` DATETIME NULL,
  `EndedAt` DATETIME NULL,
  PRIMARY KEY (`BookingID`),
  UNIQUE KEY uq_room_key (`RoomKey`),
  CHECK (`EndedAt` IS NULL OR (`OpenedAt` IS NOT NULL AND `EndedAt` >= `OpenedAt`)),
  FOREIGN KEY (`BookingID`) REFERENCES `BOOKING` (`BookingID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Allow rejoining after leaving. PHP must verify the caller is a participant before joining.
CREATE TABLE `ATTENDANCE` (
  `AttendanceID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `BookingID` INT UNSIGNED NOT NULL,
  `AccountID` INT UNSIGNED NOT NULL,
  `JoinedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `LeftAt` DATETIME NULL,
  `OpenParticipant` INT UNSIGNED GENERATED ALWAYS AS (CASE WHEN `LeftAt` IS NULL THEN `AccountID` END) STORED,
  PRIMARY KEY (`AttendanceID`),
  UNIQUE KEY uq_active_visit (`BookingID`,`OpenParticipant`),
  KEY ix_joins (`BookingID`,`AccountID`,`JoinedAt`),
  FOREIGN KEY (`BookingID`) REFERENCES `BOOKING` (`BookingID`),
  FOREIGN KEY (`AccountID`) REFERENCES `ACCOUNT` (`AccountID`),
  CHECK (`LeftAt` IS NULL OR `LeftAt` >= `JoinedAt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `SESSION_NOTE` (
  `BookingID` INT UNSIGNED NOT NULL,
  `AuthorRole` ENUM('client','coach') NOT NULL,
  `Body` TEXT NOT NULL,
  `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`BookingID`,`AuthorRole`),
  FOREIGN KEY (`BookingID`) REFERENCES `BOOKING` (`BookingID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 04  Reviews. Overall is the 1-5 star rating. PHP must check ownership and attendance.
CREATE TABLE `REVIEW` (
  `ReviewID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `BookingID` INT UNSIGNED NOT NULL,
  `BookingStatus` ENUM('pending','booked','completed','cancelled','expired','not_held') NOT NULL DEFAULT 'completed',
  `Overall` TINYINT UNSIGNED NOT NULL,
  `Punctuality` TINYINT UNSIGNED NULL,
  `Clarity` TINYINT UNSIGNED NULL,
  `Motivation` TINYINT UNSIGNED NULL,
  `Recommend` TINYINT NOT NULL,
  `Comment` TEXT NULL,
  `PublicTag` VARCHAR(120) NULL,
  `Published` TINYINT NOT NULL DEFAULT 0,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ReviewID`),
  UNIQUE KEY uq_review_booking (`BookingID`),
  FOREIGN KEY (`BookingID`,`BookingStatus`) REFERENCES `BOOKING` (`BookingID`,`Status`),
  CHECK (`BookingStatus`='completed'),
  CHECK (`Overall` BETWEEN 1 AND 5 AND `Punctuality` BETWEEN 1 AND 5
         AND `Clarity` BETWEEN 1 AND 5 AND `Motivation` BETWEEN 1 AND 5),
  CHECK (`Recommend` IN (0,1) AND `Published` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `REVIEW_TAG` (
  `ReviewID` INT UNSIGNED NOT NULL,
  `Tag` ENUM('professional','motivating','patient','personal_plan','good_results') NOT NULL,
  PRIMARY KEY (`ReviewID`,`Tag`),
  FOREIGN KEY (`ReviewID`) REFERENCES `REVIEW` (`ReviewID`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `TESTIMONIAL` (
  `TestimonialID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ReviewID` INT UNSIGNED NULL,
  `AuthorLabel` VARCHAR(255) NOT NULL,
  `RoleLabel` VARCHAR(90) NOT NULL DEFAULT 'Member',
  `Quote` TEXT NOT NULL,
  `Published` TINYINT NOT NULL DEFAULT 0,
  `DisplayOrder` SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (`TestimonialID`),
  UNIQUE KEY uq_featured_review (`ReviewID`),
  FOREIGN KEY (`ReviewID`) REFERENCES `REVIEW` (`ReviewID`),
  CHECK (`Published` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 05  Coaching, personal programs and library. One primary coach at a time per client.
CREATE TABLE `COACH_CLIENT` (
  `RelationshipID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `CoachID` INT UNSIGNED NOT NULL,
  `ClientID` INT UNSIGNED NOT NULL,
  `FocusArea` VARCHAR(120) NULL,
  `SinceDate` DATE NOT NULL,
  `EndedOn` DATE NULL,
  `IsPrimary` TINYINT NOT NULL DEFAULT 0,
  `PrimaryClientID` INT UNSIGNED GENERATED ALWAYS AS
    (CASE WHEN `IsPrimary`=1 THEN `ClientID` END) STORED,
  PRIMARY KEY (`RelationshipID`),
  UNIQUE KEY uq_coach_client (`CoachID`,`ClientID`),
  UNIQUE KEY uq_primary_coach (`PrimaryClientID`),
  KEY ix_my_coaches (`ClientID`,`EndedOn`),
  FOREIGN KEY (`CoachID`) REFERENCES `COACH` (`CoachID`),
  FOREIGN KEY (`ClientID`) REFERENCES `CLIENT_PROFILE` (`AccountID`),
  CHECK (`EndedOn` IS NULL OR `EndedOn` >= `SinceDate`),
  CHECK (`IsPrimary` IN (0,1) AND (`IsPrimary`=0 OR `EndedOn` IS NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `TRAINING_PLAN` (
  `PlanID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `RelationshipID` INT UNSIGNED NOT NULL,
  `StartDate` DATE NOT NULL,
  `TotalWeeks` SMALLINT UNSIGNED NOT NULL,
  `Summary` TEXT NOT NULL,
  `Status` ENUM('draft','active','completed','archived') NOT NULL DEFAULT 'draft',
  `ActivePair` INT UNSIGNED GENERATED ALWAYS AS
    (CASE WHEN `Status`='active' THEN `RelationshipID` END) STORED,
  PRIMARY KEY (`PlanID`),
  UNIQUE KEY uq_active_plan (`ActivePair`),
  FOREIGN KEY (`RelationshipID`) REFERENCES `COACH_CLIENT` (`RelationshipID`),
  CHECK (`TotalWeeks` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `TRAINING_PLAN_DAY` (
  `PlanDayID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `PlanID` INT UNSIGNED NOT NULL,
  `WeekNo` SMALLINT UNSIGNED NOT NULL,
  `WeekdayNo` TINYINT UNSIGNED NOT NULL,
  `Title` VARCHAR(255) NOT NULL,
  `Details` TEXT NULL,
  PRIMARY KEY (`PlanDayID`),
  KEY ix_plan_week (`PlanID`,`WeekNo`,`WeekdayNo`),
  FOREIGN KEY (`PlanID`) REFERENCES `TRAINING_PLAN` (`PlanID`) ON DELETE CASCADE,
  CHECK (`WeekNo` >= 1 AND `WeekdayNo` <= 6)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `COACH_NOTE` (
  `NoteID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `RelationshipID` INT UNSIGNED NOT NULL,
  `Opening` VARCHAR(255) NULL,
  `Body` TEXT NOT NULL,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`NoteID`),
  KEY ix_latest_note (`RelationshipID`,`CreatedAt`),
  FOREIGN KEY (`RelationshipID`) REFERENCES `COACH_CLIENT` (`RelationshipID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `CLIENT_GOAL` (
  `GoalID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `RelationshipID` INT UNSIGNED NOT NULL,
  `Title` VARCHAR(255) NOT NULL,
  `Detail` VARCHAR(500) NULL,
  `CompletedAt` DATETIME NULL,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`GoalID`),
  FOREIGN KEY (`RelationshipID`) REFERENCES `COACH_CLIENT` (`RelationshipID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Use the external exercise catalogue. Store the chosen exercise for a client and weekday.
CREATE TABLE `WORKOUT_PROGRAM` (
  `ProgramID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ClientID` INT UNSIGNED NOT NULL,
  `WeekdayNo` TINYINT UNSIGNED NOT NULL,
  `ExerciseName` VARCHAR(200) COLLATE utf8mb4_bin NOT NULL,
  `ExternalID` VARCHAR(191) COLLATE utf8mb4_bin NULL,
  `AddedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ProgramID`),
  UNIQUE KEY uq_program_name (`ClientID`,`WeekdayNo`,`ExerciseName`),
  UNIQUE KEY uq_program_source (`ClientID`,`WeekdayNo`,`ExternalID`),
  FOREIGN KEY (`ClientID`) REFERENCES `CLIENT_PROFILE` (`AccountID`) ON DELETE CASCADE,
  CHECK (`WeekdayNo` <= 6 AND CHAR_LENGTH(TRIM(`ExerciseName`)) > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `WORKOUT_LOG` (
  `LogID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ClientID` INT UNSIGNED NOT NULL,
  `Title` VARCHAR(255) NOT NULL,
  `CompletedAt` DATETIME NOT NULL,
  `DurationSeconds` INT UNSIGNED NULL,
  PRIMARY KEY (`LogID`),
  KEY ix_workouts_by_date (`ClientID`,`CompletedAt`),
  FOREIGN KEY (`ClientID`) REFERENCES `CLIENT_PROFILE` (`AccountID`),
  CHECK (`DurationSeconds` IS NULL OR `DurationSeconds` > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 06  Nutrition. Both user_id columns refer to CLIENT_PROFILE.AccountID.
-- If a day has no goal row, use the latest goals on or before the requested date.
CREATE TABLE `NUTRITION_GOALS` (
  `goal_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `calories_goal` DECIMAL(9,2) NOT NULL DEFAULT 0,
  `protein_goal` DECIMAL(9,2) NOT NULL DEFAULT 0,
  `carbs_goal` DECIMAL(9,2) NOT NULL DEFAULT 0,
  `fats_goal` DECIMAL(9,2) NOT NULL DEFAULT 0,
  `water_ml` INT UNSIGNED NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`goal_id`),
  UNIQUE KEY uq_day (`user_id`,`date`),
  FOREIGN KEY (`user_id`) REFERENCES `CLIENT_PROFILE` (`AccountID`),
  CHECK (`calories_goal` >= 0 AND `protein_goal` >= 0 AND `carbs_goal` >= 0 AND `fats_goal` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- One total per client and date. Increment the existing row when another intake is logged.
CREATE TABLE `DAILY_NUTRITION` (
  `record_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `date` DATE NOT NULL,
  `calories` DECIMAL(9,2) NOT NULL DEFAULT 0,
  `protein` DECIMAL(9,2) NOT NULL DEFAULT 0,
  `carbs` DECIMAL(9,2) NOT NULL DEFAULT 0,
  `fats` DECIMAL(9,2) NOT NULL DEFAULT 0,
  `water_ml` INT UNSIGNED NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`record_id`),
  UNIQUE KEY uq_day (`user_id`,`date`),
  FOREIGN KEY (`user_id`) REFERENCES `CLIENT_PROFILE` (`AccountID`),
  CHECK (`calories` >= 0 AND `protein` >= 0 AND `carbs` >= 0 AND `fats` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 07  Inbox and administration. The recipient is an account, including clients and coaches.
CREATE TABLE `NOTIFICATION` (
  `NotificationID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `AccountID` INT UNSIGNED NOT NULL,
  `BookingID` INT UNSIGNED NULL,
  `Type` ENUM('coaching','workouts','nutrition','booking','reminder','payout','news','water','shop','system') NOT NULL,
  `Title` VARCHAR(255) NOT NULL,
  `Text` TEXT NOT NULL,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `IsRead` BOOLEAN NOT NULL DEFAULT 0,
  PRIMARY KEY (`NotificationID`),
  KEY ix_inbox (`AccountID`,`CreatedAt`),
  KEY ix_unread (`AccountID`,`IsRead`,`CreatedAt`),
  FOREIGN KEY (`AccountID`) REFERENCES `ACCOUNT` (`AccountID`) ON DELETE CASCADE,
  FOREIGN KEY (`BookingID`) REFERENCES `BOOKING` (`BookingID`),
  CHECK (`IsRead` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `CONTACT_MESSAGE` (
  `MessageID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `AccountID` INT UNSIGNED NULL,
  `FullName` VARCHAR(255) NOT NULL,
  `Email` VARCHAR(254) NOT NULL,
  `Message` TEXT NOT NULL,
  `SubmittedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `HandledBy` INT UNSIGNED NULL,
  `HandledAt` DATETIME NULL,
  PRIMARY KEY (`MessageID`),
  FOREIGN KEY (`AccountID`) REFERENCES `ACCOUNT` (`AccountID`) ON DELETE SET NULL,
  FOREIGN KEY (`HandledBy`) REFERENCES `ADMIN` (`AccountID`),
  CHECK (CHAR_LENGTH(TRIM(`FullName`))>=3 AND CHAR_LENGTH(TRIM(`Message`))>=10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `REPORT` (
  `ReportID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ReporterID` INT UNSIGNED NULL,
  `ReporterLabel` VARCHAR(255) NULL,
  `ContactEmail` VARCHAR(254) NULL,
  `Type` ENUM('bug','coach','content','payment','other') NOT NULL,
  `Page` VARCHAR(2048) NULL,
  `Message` TEXT NOT NULL,
  `Category` VARCHAR(100) NULL,
  `TargetAccountID` INT UNSIGNED NULL,
  `TargetBookingID` INT UNSIGNED NULL,
  `TargetReviewID` INT UNSIGNED NULL,
  `TargetLabel` VARCHAR(255) NULL,
  `Screenshot` VARCHAR(255) NULL,
  `ScreenshotType` VARCHAR(50) NULL,
  `ScreenshotBytes` INT UNSIGNED NULL,
  `Priority` ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
  `Status` ENUM('pending','review','resolved','dismissed') NOT NULL DEFAULT 'pending',
  `SubmittedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `HandledBy` INT UNSIGNED NULL,
  `HandledAt` DATETIME NULL,
  `Resolution` TEXT NULL,
  PRIMARY KEY (`ReportID`),
  KEY ix_report_queue (`Status`,`Priority`,`SubmittedAt`),
  FOREIGN KEY (`ReporterID`) REFERENCES `ACCOUNT` (`AccountID`) ON DELETE SET NULL,
  FOREIGN KEY (`TargetAccountID`) REFERENCES `ACCOUNT` (`AccountID`),
  FOREIGN KEY (`TargetBookingID`) REFERENCES `BOOKING` (`BookingID`),
  FOREIGN KEY (`TargetReviewID`) REFERENCES `REVIEW` (`ReviewID`),
  FOREIGN KEY (`HandledBy`) REFERENCES `ADMIN` (`AccountID`),
  CHECK (CHAR_LENGTH(TRIM(`Message`)) > 0),
  CHECK ((`Screenshot` IS NULL AND `ScreenshotType` IS NULL AND `ScreenshotBytes` IS NULL)
     OR (`Screenshot` IS NOT NULL AND `ScreenshotType` IS NOT NULL AND `ScreenshotBytes` IS NOT NULL
         AND `ScreenshotType` IN ('image/jpeg','image/png') AND `ScreenshotBytes` BETWEEN 1 AND 5242880))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `PLATFORM_SETTINGS` (
  `SettingsID` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `AdminEmail` VARCHAR(254) NULL,
  `SupportEmail` VARCHAR(254) NULL,
  `AcceptNewCoaches` TINYINT NOT NULL DEFAULT 1,
  `NotifyUrgentReports` TINYINT NOT NULL DEFAULT 1,
  `UpdatedBy` INT UNSIGNED NULL,
  `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`SettingsID`),
  FOREIGN KEY (`UpdatedBy`) REFERENCES `ADMIN` (`AccountID`),
  CHECK (`SettingsID`=1 AND `AcceptNewCoaches` IN (0,1) AND `NotifyUrgentReports` IN (0,1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `ACTIVITY_LOG` (
  `ActivityID` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ActorID` INT UNSIGNED NULL,
  `SubjectID` INT UNSIGNED NULL,
  `ApplicationID` INT UNSIGNED NULL,
  `ReportID` INT UNSIGNED NULL,
  `EventType` VARCHAR(80) NOT NULL,
  `Summary` VARCHAR(500) NOT NULL,
  `Tag` VARCHAR(80) NULL,
  `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`ActivityID`),
  KEY ix_recent (`CreatedAt`,`ActivityID`),
  FOREIGN KEY (`ActorID`) REFERENCES `ACCOUNT` (`AccountID`) ON DELETE SET NULL,
  FOREIGN KEY (`SubjectID`) REFERENCES `ACCOUNT` (`AccountID`) ON DELETE SET NULL,
  FOREIGN KEY (`ApplicationID`) REFERENCES `COACH_APPLICATION` (`ApplicationID`),
  FOREIGN KEY (`ReportID`) REFERENCES `REPORT` (`ReportID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Directory labels plus the activity types on the coach form.
INSERT INTO `CATEGORY` (`Name`) VALUES
  ('Fitness'), ('Yoga'), ('Pilates'), ('Strength'), ('Cardio'), ('Nutrition'),
  ('Mobility'), ('Core'), ('Other');
INSERT INTO `PLATFORM_SETTINGS` (`SettingsID`) VALUES (1);

-- Check the installation. Expected result = 39 base tables and 9 category rows.
SELECT DATABASE() AS db_name, COUNT(*) AS table_count
FROM information_schema.tables
WHERE table_schema = DATABASE() AND table_type = 'BASE TABLE';
SELECT COUNT(*) AS category_count FROM `CATEGORY`;
