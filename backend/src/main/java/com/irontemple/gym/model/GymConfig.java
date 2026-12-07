package com.irontemple.gym.model;

import jakarta.persistence.*;

@Entity
@Table(name = "gym_config")
public class GymConfig {
  @Id
  private Long id = 1L;

  @Column(nullable = false, length = 80)
  private String name = "Iron Temple Fitness";

  @Column(nullable = false, length = 180)
  private String tagline = "Modern equipment, certified trainers, and transparent membership tracking.";

  @Column(name = "hero_title", nullable = false, length = 100)
  private String heroTitle = "Ready to get stronger?";

  @Column(name = "hero_line", nullable = false, length = 100)
  private String heroLine = "Start today.";

  @Column(name = "trial_text", nullable = false, length = 120)
  private String trialText = "1-day free workout";

  @Column(name = "about_text", columnDefinition = "TEXT")
  private String aboutText;

  @Column(name = "since_year")
  private Integer sinceYear;

  private String address = "Main Market Road, Sector 14";
  private String landmark;
  @Column(name = "map_link", length = 350)
  private String mapLink;

  @Column(name = "timings_json", columnDefinition = "TEXT")
  private String timingsJson = "[{\"days\":\"Mon–Sat\",\"time\":\"5–11 AM, 4–10 PM\"},{\"days\":\"Sunday\",\"time\":\"6–10 AM\"}]";

  @Column(name = "owner_name", length = 80)
  private String ownerName = "Arjun Mehta";
  @Column(name = "owner_phone", length = 20)
  private String ownerPhone = "9876543210";
  @Column(name = "owner_whatsapp", length = 20)
  private String ownerWhatsapp;
  @Column(name = "owner_email", length = 100)
  private String ownerEmail;
  @Column(name = "owner_bio", columnDefinition = "TEXT")
  private String ownerBio;
  @Lob
  @Column(name = "owner_photo", columnDefinition = "LONGTEXT")
  private String ownerPhoto;

  @Column(name = "story_title", length = 120)
  private String storyTitle;
  @Column(name = "story_text", columnDefinition = "TEXT")
  private String storyText;

  @Column(name = "upi_id", length = 80)
  private String upiId = "gym@okaxis";
  @Column(name = "upi_name", length = 80)
  private String upiName = "Iron Temple Fitness";

  @Column(name = "referral_bonus_days", nullable = false)
  private Integer referralBonusDays = 7;
  @Column(name = "referral_text", length = 180)
  private String referralText;

  @Column(name = "announcement_active", nullable = false)
  private boolean announcementActive = true;
  @Column(name = "announcement_title", length = 120)
  private String announcementTitle = "New Morning & Evening Batches Open";
  @Column(name = "announcement_text", length = 255)
  private String announcementText = "Book your complimentary 1-day trial session with our certified coaching team.";

  @Column(name = "emergency_closed", nullable = false)
  private boolean emergencyClosed = false;
  @Column(name = "emergency_date", length = 20)
  private String emergencyDate;
  @Column(name = "emergency_reopen", length = 20)
  private String emergencyReopen;
  @Column(name = "emergency_message", length = 255)
  private String emergencyMessage;

  @Column(name = "maintenance_on", nullable = false)
  private boolean maintenanceOn = false;
  @Column(name = "maintenance_message", length = 255)
  private String maintenanceMessage;
  @Column(name = "accent_color", nullable = false, length = 20)
  private String accentColor = "red";
  @Column(name = "features_json", columnDefinition = "TEXT")
  private String featuresJson = "{\"trial\":true,\"gallery\":true,\"stories\":true,\"whatsapp\":true,\"onlinePay\":true,\"referral\":true}";

  public Long getId() { return id; }
  public void setId(Long id) { this.id = id; }
  public String getName() { return name; }
  public void setName(String name) { this.name = name; }
  public String getTagline() { return tagline; }
  public void setTagline(String tagline) { this.tagline = tagline; }
  public String getHeroTitle() { return heroTitle; }
  public void setHeroTitle(String heroTitle) { this.heroTitle = heroTitle; }
  public String getHeroLine() { return heroLine; }
  public void setHeroLine(String heroLine) { this.heroLine = heroLine; }
  public String getTrialText() { return trialText; }
  public void setTrialText(String trialText) { this.trialText = trialText; }
  public String getAboutText() { return aboutText; }
  public void setAboutText(String aboutText) { this.aboutText = aboutText; }
  public Integer getSinceYear() { return sinceYear; }
  public void setSinceYear(Integer sinceYear) { this.sinceYear = sinceYear; }
  public String getAddress() { return address; }
  public void setAddress(String address) { this.address = address; }
  public String getLandmark() { return landmark; }
  public void setLandmark(String landmark) { this.landmark = landmark; }
  public String getMapLink() { return mapLink; }
  public void setMapLink(String mapLink) { this.mapLink = mapLink; }
  public String getTimingsJson() { return timingsJson; }
  public void setTimingsJson(String timingsJson) { this.timingsJson = timingsJson; }
  public String getOwnerName() { return ownerName; }
  public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
  public String getOwnerPhone() { return ownerPhone; }
  public void setOwnerPhone(String ownerPhone) { this.ownerPhone = ownerPhone; }
  public String getOwnerWhatsapp() { return ownerWhatsapp; }
  public void setOwnerWhatsapp(String ownerWhatsapp) { this.ownerWhatsapp = ownerWhatsapp; }
  public String getOwnerEmail() { return ownerEmail; }
  public void setOwnerEmail(String ownerEmail) { this.ownerEmail = ownerEmail; }
  public String getOwnerBio() { return ownerBio; }
  public void setOwnerBio(String ownerBio) { this.ownerBio = ownerBio; }
  public String getOwnerPhoto() { return ownerPhoto; }
  public void setOwnerPhoto(String ownerPhoto) { this.ownerPhoto = ownerPhoto; }
  public String getStoryTitle() { return storyTitle; }
  public void setStoryTitle(String storyTitle) { this.storyTitle = storyTitle; }
  public String getStoryText() { return storyText; }
  public void setStoryText(String storyText) { this.storyText = storyText; }
  public String getUpiId() { return upiId; }
  public void setUpiId(String upiId) { this.upiId = upiId; }
  public String getUpiName() { return upiName; }
  public void setUpiName(String upiName) { this.upiName = upiName; }
  public Integer getReferralBonusDays() { return referralBonusDays; }
  public void setReferralBonusDays(Integer referralBonusDays) { this.referralBonusDays = referralBonusDays; }
  public String getReferralText() { return referralText; }
  public void setReferralText(String referralText) { this.referralText = referralText; }
  public boolean isAnnouncementActive() { return announcementActive; }
  public void setAnnouncementActive(boolean announcementActive) { this.announcementActive = announcementActive; }
  public String getAnnouncementTitle() { return announcementTitle; }
  public void setAnnouncementTitle(String announcementTitle) { this.announcementTitle = announcementTitle; }
  public String getAnnouncementText() { return announcementText; }
  public void setAnnouncementText(String announcementText) { this.announcementText = announcementText; }
  public boolean isEmergencyClosed() { return emergencyClosed; }
  public void setEmergencyClosed(boolean emergencyClosed) { this.emergencyClosed = emergencyClosed; }
  public String getEmergencyDate() { return emergencyDate; }
  public void setEmergencyDate(String emergencyDate) { this.emergencyDate = emergencyDate; }
  public String getEmergencyReopen() { return emergencyReopen; }
  public void setEmergencyReopen(String emergencyReopen) { this.emergencyReopen = emergencyReopen; }
  public String getEmergencyMessage() { return emergencyMessage; }
  public void setEmergencyMessage(String emergencyMessage) { this.emergencyMessage = emergencyMessage; }
  public boolean isMaintenanceOn() { return maintenanceOn; }
  public void setMaintenanceOn(boolean maintenanceOn) { this.maintenanceOn = maintenanceOn; }
  public String getMaintenanceMessage() { return maintenanceMessage; }
  public void setMaintenanceMessage(String maintenanceMessage) { this.maintenanceMessage = maintenanceMessage; }
  public String getAccentColor() { return accentColor; }
  public void setAccentColor(String accentColor) { this.accentColor = accentColor; }
  public String getFeaturesJson() { return featuresJson; }
  public void setFeaturesJson(String featuresJson) { this.featuresJson = featuresJson; }
}
