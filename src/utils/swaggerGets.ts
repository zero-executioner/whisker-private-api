/* Generated from the public Whisker swagger GET operations.
 * Source: https://api.wskr.io/swagger/v1/swagger.json
 * Writes (POST, PUT, PATCH, DELETE) are omitted on purpose.
 */
export interface SwaggerGet {
  path: string;
  query: string[];
}

export const SWAGGER_GETS: SwaggerGet[] = [
  {
    "path": "/api/ApplianceDetection/clusterReviews/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/ApplianceDetection/{siteId}/{applianceType}",
    "query": []
  },
  {
    "path": "/api/ApplianceDetection/{siteId}/{applianceType}/trueCount",
    "query": []
  },
  {
    "path": "/api/Billing/payment/setup/{userId}",
    "query": [
      "serialNumber",
      "apiVersion"
    ]
  },
  {
    "path": "/api/Billing/subscriptions/{userId}",
    "query": []
  },
  {
    "path": "/api/Campaign/all",
    "query": []
  },
  {
    "path": "/api/Campaign/benchmark",
    "query": []
  },
  {
    "path": "/api/Campaign/benchmarkCampaigns",
    "query": []
  },
  {
    "path": "/api/Campaign/group/{groupId}",
    "query": []
  },
  {
    "path": "/api/ContractManagement/Shipments/AnalyticsSearch",
    "query": [
      "from",
      "to",
      "orgId",
      "groupId",
      "q",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/Shipments/AnalyticsSearch/Export",
    "query": [
      "from",
      "to",
      "orgId",
      "groupId",
      "q"
    ]
  },
  {
    "path": "/api/ContractManagement/StagedItems",
    "query": []
  },
  {
    "path": "/api/ContractManagement/assignment/forEnrollment/{enrollmentId}",
    "query": []
  },
  {
    "path": "/api/ContractManagement/assignment/{enrollmentId}/{eventId}",
    "query": []
  },
  {
    "path": "/api/ContractManagement/contract",
    "query": [
      "groupId",
      "lifecycle",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/capacityUtilizationSnapshot",
    "query": [
      "utilizationThreshold"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/records",
    "query": [
      "type",
      "from",
      "to",
      "groupId",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{contractId}/activationMetrics",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{contractId}/enrollmentGoalCounts",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{id}",
    "query": []
  },
  {
    "path": "/api/ContractManagement/contract/{id}/aggregate",
    "query": [
      "type",
      "from",
      "to",
      "groupId"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{id}/assignments",
    "query": [
      "exemptOnly",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{id}/audit-log",
    "query": [
      "start",
      "end",
      "user",
      "enrollmentId",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{id}/billingExport",
    "query": [
      "periodStart",
      "periodEnd"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{id}/billingExport/summary",
    "query": [
      "periodStart",
      "periodEnd"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{id}/businessIntelligence",
    "query": []
  },
  {
    "path": "/api/ContractManagement/contract/{id}/enrollments",
    "query": [
      "shipmentReason",
      "start",
      "end",
      "billable",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{id}/eventExport",
    "query": [
      "periodStart",
      "periodEnd"
    ]
  },
  {
    "path": "/api/ContractManagement/contract/{id}/reconciliationCounts",
    "query": []
  },
  {
    "path": "/api/ContractManagement/contract/{id}/shipmentReasonConfig",
    "query": []
  },
  {
    "path": "/api/ContractManagement/contracts",
    "query": [
      "lifecycle",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/contracts/enrollmentGoals",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/ContractManagement/monitoring/capacity",
    "query": [
      "org",
      "group",
      "lifecycle",
      "minUtilization",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/monitoring/capacity/{contractId}/nth-shipment",
    "query": [
      "n"
    ]
  },
  {
    "path": "/api/ContractManagement/monitoring/queue",
    "query": [
      "org",
      "group"
    ]
  },
  {
    "path": "/api/ContractManagement/monitoring/throughput",
    "query": [
      "start",
      "end",
      "granularity"
    ]
  },
  {
    "path": "/api/ContractManagement/org",
    "query": [
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/org/{orgId}",
    "query": []
  },
  {
    "path": "/api/ContractManagement/org/{orgId}/contracts",
    "query": [
      "lifecycle",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/ContractManagement/reports/billing/export/{type}",
    "query": [
      "month",
      "year",
      "format"
    ]
  },
  {
    "path": "/api/ContractManagement/reports/billing/stats",
    "query": [
      "month",
      "year"
    ]
  },
  {
    "path": "/api/Contractor",
    "query": []
  },
  {
    "path": "/api/Contractor/paginated",
    "query": [
      "limit",
      "lastId"
    ]
  },
  {
    "path": "/api/Contractor/{id}",
    "query": []
  },
  {
    "path": "/api/Contractor/{id}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/Contractor/{id}/homeowners",
    "query": [
      "limit",
      "lastUserId"
    ]
  },
  {
    "path": "/api/ContractorScheduling/Request/{schedulingRequestId}/pictures",
    "query": []
  },
  {
    "path": "/api/ContractorScheduling/appointment/{schedulingId}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/ContractorScheduling/appointments",
    "query": [
      "serialNumber",
      "userId",
      "startUtc",
      "endUtc",
      "isReturnVisit",
      "isCancelled",
      "isComplete",
      "includeUnscheduled"
    ]
  },
  {
    "path": "/api/ContractorScheduling/calendar/appointments.ics",
    "query": [
      "startUtc",
      "endUtc",
      "sedgwick"
    ]
  },
  {
    "path": "/api/ContractorScheduling/request/{schedulingId}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/ContractorScheduling/requests",
    "query": [
      "serialNumber",
      "userId",
      "startUtc",
      "endUtc",
      "isCancelled",
      "saveId"
    ]
  },
  {
    "path": "/api/ContractorScheduling/user/{userId}/record/{schedulingId}/Appointment",
    "query": []
  },
  {
    "path": "/api/ContractorScheduling/user/{userId}/record/{schedulingId}/history",
    "query": []
  },
  {
    "path": "/api/Customers/{groupId}/{userId}/{enrollmentId}",
    "query": []
  },
  {
    "path": "/api/Dashboard",
    "query": []
  },
  {
    "path": "/api/Dashboard/CancelledSearchSites",
    "query": [
      "searchText",
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/DeviceMetrics/DevicesByState",
    "query": []
  },
  {
    "path": "/api/Dashboard/EfhSitesOnly",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/FinanceProgramMetrics/EnrollmentsAndShipments",
    "query": [
      "groupCategoryIds"
    ]
  },
  {
    "path": "/api/Dashboard/FinanceProgramMetrics/Summary",
    "query": [
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/Dashboard/GetAllFireReviewStatusSites",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/GetBillingActivationsByDate/{date}",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/GetBillingCancellationsByDate/{date}",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/GetDevicesBySiteId/{siteId}",
    "query": []
  },
  {
    "path": "/api/Dashboard/GetElectricalFireHazardBySerialNumber/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/Dashboard/GetNavigatorParameters",
    "query": []
  },
  {
    "path": "/api/Dashboard/GetNavigatorSearchResults",
    "query": [
      "searchParameter",
      "groupId",
      "isStrictEmailSearch"
    ]
  },
  {
    "path": "/api/Dashboard/GetSummaryTable",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/GetSummaryTableFleetMetrics",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/GetUtilityFireHazardBySiteId/{siteId}",
    "query": []
  },
  {
    "path": "/api/Dashboard/HomeYears",
    "query": [
      "groupId",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/Dashboard/ProductMetrics/D2CMetrics",
    "query": [
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/Dashboard/ProductMetrics/OrgMetrics",
    "query": [
      "groupId",
      "startDate",
      "endDate",
      "contractId"
    ]
  },
  {
    "path": "/api/Dashboard/ProgramMetrics/Scm",
    "query": []
  },
  {
    "path": "/api/Dashboard/ProgramMetrics/Summary",
    "query": [
      "sinceDate"
    ]
  },
  {
    "path": "/api/Dashboard/SearchSites",
    "query": [
      "searchText",
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/SiteIdentifiers",
    "query": [
      "macAddress",
      "serialNumber",
      "enrollmentId",
      "siteId",
      "subscriptionId",
      "userId"
    ]
  },
  {
    "path": "/api/Dashboard/UfhSitesOnly",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/cancellationReport",
    "query": [
      "startDateUtc",
      "endDateUtc",
      "groupId",
      "cancellationReason"
    ]
  },
  {
    "path": "/api/Dashboard/cancellationsByReason",
    "query": [
      "startDateUtc",
      "endDateUtc",
      "groupId",
      "cancellationReason"
    ]
  },
  {
    "path": "/api/Dashboard/cancelled",
    "query": []
  },
  {
    "path": "/api/Dashboard/cancelled/{groupId}",
    "query": []
  },
  {
    "path": "/api/Dashboard/cancelledDevice/{groupId}/{siteId}",
    "query": []
  },
  {
    "path": "/api/Dashboard/cancelledDuringHazard",
    "query": [
      "startDateUtc",
      "endDateUtc",
      "groupId",
      "cancellationReason"
    ]
  },
  {
    "path": "/api/Dashboard/clusterReview",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/dataUsage",
    "query": [
      "serialNumber",
      "userId",
      "days"
    ]
  },
  {
    "path": "/api/Dashboard/deliveryToInstall/delivered/{year}/{month}/{day}",
    "query": [
      "groupId",
      "shippingStateProvince",
      "days"
    ]
  },
  {
    "path": "/api/Dashboard/deliveryToInstall/ordered/{year}/{month}/{day}",
    "query": [
      "groupId",
      "shippingStateProvince",
      "days"
    ]
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsDaily",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsDaily/{groupId}",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsDaily/{groupId}/{year}/{month}",
    "query": [
      "state"
    ]
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsDailyCumulative",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsDailyCumulative/{groupId}",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsDailyCumulative/{groupId}/{year}/{month}",
    "query": [
      "state"
    ]
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsLastUpdated/{groupId}",
    "query": []
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsMonthly/{groupId}",
    "query": [
      "state"
    ]
  },
  {
    "path": "/api/Dashboard/enrollmentMetricsMonthlyCumulative/{groupId}",
    "query": [
      "state"
    ]
  },
  {
    "path": "/api/Dashboard/failedInstallCohorts",
    "query": [
      "groupId",
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/Dashboard/failedInstalls",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/Dashboard/fleetMetrics",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/Dashboard/fleetMetrics/{groupId}",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/Dashboard/fleetMetrics/{groupId}/{year}/{month}/{day}",
    "query": []
  },
  {
    "path": "/api/Dashboard/internal",
    "query": []
  },
  {
    "path": "/api/Dashboard/internal/{groupId}",
    "query": []
  },
  {
    "path": "/api/Dashboard/kml",
    "query": []
  },
  {
    "path": "/api/Dashboard/kml/{groupId}",
    "query": []
  },
  {
    "path": "/api/Dashboard/programdata/{context}",
    "query": [
      "groupId",
      "startDate",
      "endDate",
      "state",
      "shipmentReason",
      "activated"
    ]
  },
  {
    "path": "/api/Dashboard/sites/{siteId}",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Dashboard/users/{userId}",
    "query": []
  },
  {
    "path": "/api/Dashboard/{groupId}",
    "query": []
  },
  {
    "path": "/api/Datafeed/deviceDataSummary",
    "query": [
      "siteId",
      "serialNumber",
      "wifiMacAddress",
      "reviewLimit",
      "annotationsLimit",
      "commentLimit",
      "notificationLimit",
      "picturesLimit"
    ]
  },
  {
    "path": "/api/Datafeed/deviceLocations",
    "query": [
      "groupId",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/Datafeed/devices",
    "query": [
      "limit",
      "offset",
      "all"
    ]
  },
  {
    "path": "/api/Datafeed/groupSummary",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Datafeed/siteDetails",
    "query": [
      "siteId"
    ]
  },
  {
    "path": "/api/Datafeed/siteIds",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Datafeed/userIds",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/Datafeed/weeklyReportOptOuts",
    "query": []
  },
  {
    "path": "/api/Devices",
    "query": [
      "socSerialNumber",
      "wifiMacAddress",
      "pcbId"
    ]
  },
  {
    "path": "/api/Devices/cancelled",
    "query": []
  },
  {
    "path": "/api/Devices/installHistory",
    "query": [
      "serialNumber",
      "userId"
    ]
  },
  {
    "path": "/api/Devices/lastRssiNotification",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/Devices/latestContractorRequestId",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/Devices/offline",
    "query": [
      "limit",
      "lastSerialNumber",
      "groupId"
    ]
  },
  {
    "path": "/api/Devices/onlineDeviceStatistic",
    "query": [
      "cutOffTimestamp"
    ]
  },
  {
    "path": "/api/Devices/pauseEmail",
    "query": []
  },
  {
    "path": "/api/Devices/pauseEmail/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/Devices/rawData",
    "query": []
  },
  {
    "path": "/api/Devices/rebootNeeded",
    "query": [
      "hours"
    ]
  },
  {
    "path": "/api/Devices/reviewLevel",
    "query": [
      "minLevel",
      "maxLevel",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/Devices/reviewLevels",
    "query": [
      "level",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/Devices/search",
    "query": [
      "searchTerm",
      "limit"
    ]
  },
  {
    "path": "/api/Devices/suspendedSensors/{groupId}",
    "query": [
      "validTimestamp"
    ]
  },
  {
    "path": "/api/Devices/v1/latestContractorRequestId",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}",
    "query": [
      "userId"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/fireAlgorithmOutput",
    "query": [
      "numDays"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/powerQuality",
    "query": [
      "userId",
      "localDate"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/powerQuality/dateRange",
    "query": [
      "userId",
      "localStartDateTime",
      "localEndDateTime"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/powerQualitySummary",
    "query": [
      "userId",
      "year",
      "month"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/qualityMetrics",
    "query": []
  },
  {
    "path": "/api/Devices/{serialNumber}/rawDataSystemMetrics",
    "query": [
      "historyLimit",
      "daysOfHistory",
      "minutesInterval"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/reviewStatus",
    "query": [
      "historyLimit"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/systemMetrics",
    "query": [
      "historyLimit",
      "daysOfHistory",
      "minutesInterval"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/version",
    "query": []
  },
  {
    "path": "/api/Devices/{serialNumber}/voltage",
    "query": [
      "userId",
      "localDate"
    ]
  },
  {
    "path": "/api/Devices/{serialNumber}/voltage/dateRange",
    "query": [
      "userId",
      "localStartDateTime",
      "localEndDateTime"
    ]
  },
  {
    "path": "/api/Enrollment/GetEnrollments",
    "query": [
      "limit",
      "offset",
      "groupId",
      "claimStatus",
      "isOptOut"
    ]
  },
  {
    "path": "/api/Enrollment/Group/{groupId}",
    "query": [
      "partnerId"
    ]
  },
  {
    "path": "/api/Enrollment/Group/{groupId}/Installs",
    "query": [
      "partnerId"
    ]
  },
  {
    "path": "/api/Enrollment/History/{enrollmentId}",
    "query": []
  },
  {
    "path": "/api/Enrollment/Pending/{groupId}",
    "query": [
      "isEligible",
      "confirmedIneligible",
      "consistentRead"
    ]
  },
  {
    "path": "/api/Enrollment/Search",
    "query": [
      "searchParameter",
      "groupId",
      "statusFilter"
    ]
  },
  {
    "path": "/api/Eula/LatestEulaAccepted/{userId}",
    "query": [
      "eulaType"
    ]
  },
  {
    "path": "/api/Eula/LatestVersion",
    "query": [
      "eulaType"
    ]
  },
  {
    "path": "/api/Events/Exports/EarliestMonthStored/Partner/{groupId}",
    "query": []
  },
  {
    "path": "/api/Events/Exports/GeneratePresignedLinks/Partner/{groupId}",
    "query": [
      "month"
    ]
  },
  {
    "path": "/api/Events/GetPowerQualityEvents/{serialNumber}",
    "query": [
      "userId",
      "groupId",
      "endDateLocal",
      "startDateLocal",
      "severity"
    ]
  },
  {
    "path": "/api/Events/Grid",
    "query": [
      "startDate",
      "endDate",
      "type"
    ]
  },
  {
    "path": "/api/Events/Notifications/{serialNumber}",
    "query": [
      "userId",
      "siteId",
      "endDateLocal",
      "startDateLocal",
      "excludeCleared"
    ]
  },
  {
    "path": "/api/Events/{serialNumber}",
    "query": [
      "userId",
      "localDate",
      "severity"
    ]
  },
  {
    "path": "/api/FireSafetyTeam/teams",
    "query": []
  },
  {
    "path": "/api/FireSafetyTeam/teams/people",
    "query": []
  },
  {
    "path": "/api/FireSafetyTeam/teams/people/{userId}",
    "query": []
  },
  {
    "path": "/api/FireSafetyTeam/teams/{id}",
    "query": []
  },
  {
    "path": "/api/GroupFeatures/{context}",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/GroupFeatures/{context}/groups",
    "query": [
      "feature"
    ]
  },
  {
    "path": "/api/Groups",
    "query": [
      "excludeHidden"
    ]
  },
  {
    "path": "/api/Groups/domain/users/{groupId}",
    "query": []
  },
  {
    "path": "/api/Groups/domain/{value}",
    "query": []
  },
  {
    "path": "/api/Groups/domain/{value}/users",
    "query": []
  },
  {
    "path": "/api/Groups/superUserGroup/isUserAdmin/{userId}",
    "query": []
  },
  {
    "path": "/api/Groups/{groupId}/Users/{userId}/Role",
    "query": []
  },
  {
    "path": "/api/Groups/{id}",
    "query": []
  },
  {
    "path": "/api/Groups/{id}/devices/count",
    "query": []
  },
  {
    "path": "/api/Groups/{id}/logos",
    "query": []
  },
  {
    "path": "/api/Groups/{id}/users",
    "query": [
      "role"
    ]
  },
  {
    "path": "/api/Groups/{id}/usersWithRoles",
    "query": [
      "role"
    ]
  },
  {
    "path": "/api/Groups/{parentId}/childOrgs",
    "query": []
  },
  {
    "path": "/api/InternalReporting/TotalTingIntervals",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/InternalReporting/TotalTingYearsHistorical",
    "query": []
  },
  {
    "path": "/api/InternalReporting/TotalTingYearsSum",
    "query": []
  },
  {
    "path": "/api/InternalReporting/programActivity",
    "query": [
      "start",
      "end",
      "groupId"
    ]
  },
  {
    "path": "/api/InternalReporting/provisioning",
    "query": [
      "provisioningStartTime",
      "provisioningEndTime"
    ]
  },
  {
    "path": "/api/InternalReporting/sfpa",
    "query": [
      "start",
      "end"
    ]
  },
  {
    "path": "/api/Locations/fips6/{fips6}",
    "query": []
  },
  {
    "path": "/api/Locations/ugc/{ugc}",
    "query": []
  },
  {
    "path": "/api/Messaging/jwt/{userId}",
    "query": []
  },
  {
    "path": "/api/News/stories",
    "query": [
      "userId"
    ]
  },
  {
    "path": "/api/News/stories/{userId}",
    "query": []
  },
  {
    "path": "/api/Notifications/badgeCount/{userId}",
    "query": []
  },
  {
    "path": "/api/Notifications/history/{userId}",
    "query": [
      "sentStartUtc",
      "sentEndUtc",
      "excludeStatuses",
      "excludeCleared"
    ]
  },
  {
    "path": "/api/Notifications/latest/{serialNumber}",
    "query": [
      "eventType"
    ]
  },
  {
    "path": "/api/ParticipationAgreement/{serialNumber}/{groupId}",
    "query": []
  },
  {
    "path": "/api/PowerInsights/Plans",
    "query": []
  },
  {
    "path": "/api/PowerInsights/Plans/{userId}",
    "query": []
  },
  {
    "path": "/api/PowerInsights/coverage",
    "query": [
      "latitude",
      "longitude"
    ]
  },
  {
    "path": "/api/PowerInsights/{userId}",
    "query": []
  },
  {
    "path": "/api/PowerQuality/GetAllReviews",
    "query": [
      "statusList"
    ]
  },
  {
    "path": "/api/PowerQuality/reviews",
    "query": [
      "status"
    ]
  },
  {
    "path": "/api/PowerQuality/reviews/{siteId}/history",
    "query": [
      "historyLimit"
    ]
  },
  {
    "path": "/api/ReviewStatusSnapshot/Search",
    "query": [
      "serialNumber",
      "efhStatus",
      "ufhStatus",
      "startDate",
      "endDate",
      "afterId",
      "limit"
    ]
  },
  {
    "path": "/api/ReviewStatusSnapshot/id/{snapshotId}",
    "query": []
  },
  {
    "path": "/api/ReviewStatusSnapshot/serial/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/Saves/Attachment/File/{s3Bucket}/{s3Key}",
    "query": []
  },
  {
    "path": "/api/Saves/Attachment/Metadata/{caseId}/{attachmentType}",
    "query": [
      "dateElectricianVisit"
    ]
  },
  {
    "path": "/api/Saves/Attachment/Thumbnail/{s3Bucket}/{s3Key}",
    "query": []
  },
  {
    "path": "/api/Saves/Attachment/Zip/{caseId}/{attachmentType}",
    "query": [
      "dateElectricianVisit"
    ]
  },
  {
    "path": "/api/Saves/Reports/SavesByCaseManager",
    "query": [
      "startDate",
      "endDate",
      "level",
      "caseManagerId"
    ]
  },
  {
    "path": "/api/Saves/Reports/SavesByHazardType",
    "query": [
      "groupId",
      "hazardType"
    ]
  },
  {
    "path": "/api/Saves/Reports/SavesByResolveDate",
    "query": [
      "groupId",
      "hazardResolveDate"
    ]
  },
  {
    "path": "/api/Saves/Reports/Search",
    "query": [
      "SearchTerm",
      "StateProvince",
      "GroupId",
      "HazardType",
      "Limit",
      "Offset",
      "OrderBy",
      "InstallDate",
      "InstallDateStart",
      "InstallDateEnd",
      "DateHazardMitigationInitiated",
      "DateHazardMitigationInitiatedStart",
      "DateHazardMitigationInitiatedEnd",
      "DateHazardResolved",
      "DateHazardResolvedStart",
      "DateHazardResolvedEnd"
    ]
  },
  {
    "path": "/api/Saves/attachment/Metadata/{caseId}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/Saves/efh/{serialNumber}/{timestampUtc}",
    "query": []
  },
  {
    "path": "/api/Saves/history",
    "query": [
      "startDate",
      "endDate",
      "managerReview",
      "submit",
      "reportToPartner",
      "limit",
      "lastId"
    ]
  },
  {
    "path": "/api/Saves/metrics/caseManager/{managerId}",
    "query": [
      "caseManagerId",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/Saves/mitigationVisit/schedulingRequest/{schedulingRequestId}",
    "query": []
  },
  {
    "path": "/api/Saves/mitigationVisit/{caseId}",
    "query": []
  },
  {
    "path": "/api/Saves/mitigationVisit/{caseId}/{dateElectricianVisit}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/Saves/mitigationVisits",
    "query": [
      "startDate",
      "endDate",
      "limit",
      "lastCaseId",
      "lastDateElectricianVisit"
    ]
  },
  {
    "path": "/api/Saves/site/{siteId}",
    "query": []
  },
  {
    "path": "/api/Saves/tingCreditRemaining",
    "query": [
      "serialNumber",
      "siteId",
      "rootSubscriptionId"
    ]
  },
  {
    "path": "/api/Saves/ufh/{siteId}/{timestampUtc}",
    "query": []
  },
  {
    "path": "/api/Saves/{caseId}",
    "query": []
  },
  {
    "path": "/api/Saves/{caseId}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/Saves/{s3Bucket}/{s3Key}",
    "query": []
  },
  {
    "path": "/api/Sites",
    "query": [
      "userId",
      "groupId",
      "wifiMacAddress",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/Sites/Device/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/Sites/GetSiteById/{siteId}",
    "query": []
  },
  {
    "path": "/api/Sites/Group/{groupId}",
    "query": [
      "limit",
      "offset",
      "activatedSitesOnly"
    ]
  },
  {
    "path": "/api/Sites/fips6/{fips6}",
    "query": []
  },
  {
    "path": "/api/Sites/ugc/{ugc}",
    "query": []
  },
  {
    "path": "/api/Sites/{siteId}",
    "query": []
  },
  {
    "path": "/api/Sites/{siteId}/History",
    "query": []
  },
  {
    "path": "/api/SocialSharing/Notification/Image/{requestId}",
    "query": [
      "title",
      "text"
    ]
  },
  {
    "path": "/api/SocialSharing/Notification/{notificationId}/user/{userId}",
    "query": []
  },
  {
    "path": "/api/SocialSharing/Static/{contentType}",
    "query": []
  },
  {
    "path": "/api/SocialSharing/Static/{contentType}/user/{userId}",
    "query": []
  },
  {
    "path": "/api/Telemetry/DeviceTTPMetricsByMacAddress/{macAddress}",
    "query": []
  },
  {
    "path": "/api/Telemetry/GetDeviceTelemetryByMacAddress/{macAddress}",
    "query": []
  },
  {
    "path": "/api/Telemetry/GetDeviceTelemetryBySerialNumber/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/Telemetry/onlineStatus/{macAddress}",
    "query": []
  },
  {
    "path": "/api/TingFire",
    "query": []
  },
  {
    "path": "/api/TingFire/TingImage",
    "query": [
      "key"
    ]
  },
  {
    "path": "/api/TingFire/TingImageNames",
    "query": []
  },
  {
    "path": "/api/TingFire/{siteId}",
    "query": []
  },
  {
    "path": "/api/Troubleshooting/jsonFlow/{userId}/{troubleshootingType}",
    "query": []
  },
  {
    "path": "/api/Troubleshooting/records",
    "query": [
      "serialNumber",
      "userId",
      "includeArchived"
    ]
  },
  {
    "path": "/api/Troubleshooting/response/{userId}/{siteId}/{serialNumber}/{recordId}",
    "query": []
  },
  {
    "path": "/api/Troubleshooting/types",
    "query": [
      "isActive"
    ]
  },
  {
    "path": "/api/Troubleshooting/types/{troubleshootingType}",
    "query": []
  },
  {
    "path": "/api/Users",
    "query": [
      "serialNumber",
      "searchTerm"
    ]
  },
  {
    "path": "/api/Users/Cognito",
    "query": []
  },
  {
    "path": "/api/Users/Cognito/search",
    "query": [
      "searchTerm",
      "searchAttribute",
      "userPool",
      "prefixMatch"
    ]
  },
  {
    "path": "/api/Users/offlineUsers",
    "query": [
      "requestDate"
    ]
  },
  {
    "path": "/api/Users/pauseFailedInstallReminders/{email}",
    "query": []
  },
  {
    "path": "/api/Users/pauseInstallationReminders/{email}",
    "query": []
  },
  {
    "path": "/api/Users/roles",
    "query": []
  },
  {
    "path": "/api/Users/settings/ndiEnabled",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/Users/{id}",
    "query": []
  },
  {
    "path": "/api/Users/{id}/conditions",
    "query": []
  },
  {
    "path": "/api/Users/{userId}/roles",
    "query": []
  },
  {
    "path": "/api/Values",
    "query": []
  },
  {
    "path": "/api/Values/{id}",
    "query": []
  },
  {
    "path": "/api/Version",
    "query": []
  },
  {
    "path": "/api/Webhook/subscriber/id",
    "query": [
      "id"
    ]
  },
  {
    "path": "/api/Webhook/subscriber/key",
    "query": [
      "topicName",
      "subscriberName"
    ]
  },
  {
    "path": "/api/Webhook/subscriber/topic",
    "query": [
      "topicName"
    ]
  },
  {
    "path": "/api/Zendesk/macros/event",
    "query": []
  },
  {
    "path": "/api/Zendesk/macros/initial",
    "query": []
  },
  {
    "path": "/api/Zendesk/metadata/list_macros",
    "query": []
  },
  {
    "path": "/api/Zendesk/metadata/list_ticket_fields",
    "query": []
  },
  {
    "path": "/api/scm/contract/allocations/get",
    "query": [
      "contractId"
    ]
  },
  {
    "path": "/api/scm/contract/enrollmentGoalCounts",
    "query": [
      "contractId",
      "groupId"
    ]
  },
  {
    "path": "/api/scm/contract/enrollmentGoals",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/scm/contract/get",
    "query": [
      "onlyContractGroups"
    ]
  },
  {
    "path": "/api/scm/contract/hierarchy/get",
    "query": [
      "contractId"
    ]
  },
  {
    "path": "/api/scm/contract/overrides/get",
    "query": [
      "contractId"
    ]
  },
  {
    "path": "/api/scm/contract/summary",
    "query": []
  },
  {
    "path": "/api/scm/enrollment/missing/view",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/scm/error/view",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/scm/event/view",
    "query": [
      "orderId"
    ]
  },
  {
    "path": "/api/scm/job/view",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/scm/logistics/view",
    "query": [
      "orderId"
    ]
  },
  {
    "path": "/api/scm/logisticsPartner/get",
    "query": []
  },
  {
    "path": "/api/scm/order/view",
    "query": [
      "searchText",
      "limit"
    ]
  },
  {
    "path": "/api/scm/order/warranty/view",
    "query": [
      "searchText",
      "limit"
    ]
  },
  {
    "path": "/api/scm/rsf/inventory/view",
    "query": []
  },
  {
    "path": "/api/scm/shipments/delayed/view",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/scm/sku/get",
    "query": []
  },
  {
    "path": "/api/scm/tax/summary",
    "query": [
      "startDateTime",
      "endDateTime",
      "reportId",
      "paged",
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/scm/warehouse/get",
    "query": []
  },
  {
    "path": "/api/subscriptions/ActiveSubscription",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/subscriptions/EligibilityCheck/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/subscriptions/GetSubscriptionHistory",
    "query": [
      "siteId",
      "groupId"
    ]
  },
  {
    "path": "/api/subscriptions/GetSubscriptionsNearExpiration",
    "query": [
      "groupId",
      "month",
      "year"
    ]
  },
  {
    "path": "/api/subscriptions/GetSubscriptionsRenewalList",
    "query": [
      "groupId",
      "month",
      "year"
    ]
  },
  {
    "path": "/api/subscriptions/Group/{groupId}/History/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/subscriptions/History/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/subscriptions/PartnerEligibilityReport",
    "query": [
      "groupId",
      "startDate",
      "endDate",
      "reasonCode"
    ]
  },
  {
    "path": "/api/subscriptions/SubscriptionHistoryBySerialNumber",
    "query": [
      "serialNumber",
      "siteId",
      "groupId"
    ]
  },
  {
    "path": "/api/subscriptions/eligibility/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/subscriptions/sfpa/acceptancequeue",
    "query": [
      "limitDate"
    ]
  },
  {
    "path": "/api/v1/ApplianceDetection/clusterReviews/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/ApplianceDetection/{siteId}/{applianceType}",
    "query": []
  },
  {
    "path": "/api/v1/ApplianceDetection/{siteId}/{applianceType}/trueCount",
    "query": []
  },
  {
    "path": "/api/v1/Billing/payment/setup/{userId}",
    "query": [
      "serialNumber",
      "apiVersion"
    ]
  },
  {
    "path": "/api/v1/Billing/subscriptions/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/CipherTroubleshooting/tags",
    "query": [
      "isActive"
    ]
  },
  {
    "path": "/api/v1/CipherTroubleshooting/tags/{tag}",
    "query": []
  },
  {
    "path": "/api/v1/CipherTroubleshooting/tags/{tag}/flow",
    "query": []
  },
  {
    "path": "/api/v1/CipherTroubleshooting/{userId}/{serialNumber}/sessions",
    "query": [
      "includeArchived"
    ]
  },
  {
    "path": "/api/v1/CipherTroubleshooting/{userId}/{serialNumber}/sessions/{sessionId}",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/Shipments/AnalyticsSearch",
    "query": [
      "from",
      "to",
      "orgId",
      "groupId",
      "q",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/Shipments/AnalyticsSearch/Export",
    "query": [
      "from",
      "to",
      "orgId",
      "groupId",
      "q"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/StagedItems",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/assignment/forEnrollment/{enrollmentId}",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/assignment/{enrollmentId}/{eventId}",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/contract",
    "query": [
      "groupId",
      "lifecycle",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/capacityUtilizationSnapshot",
    "query": [
      "utilizationThreshold"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/records",
    "query": [
      "type",
      "from",
      "to",
      "groupId",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{contractId}/activationMetrics",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{contractId}/enrollmentGoalCounts",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/aggregate",
    "query": [
      "type",
      "from",
      "to",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/assignments",
    "query": [
      "exemptOnly",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/audit-log",
    "query": [
      "start",
      "end",
      "user",
      "enrollmentId",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/billingExport",
    "query": [
      "periodStart",
      "periodEnd"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/billingExport/summary",
    "query": [
      "periodStart",
      "periodEnd"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/businessIntelligence",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/enrollments",
    "query": [
      "shipmentReason",
      "start",
      "end",
      "billable",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/eventExport",
    "query": [
      "periodStart",
      "periodEnd"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/reconciliationCounts",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/contract/{id}/shipmentReasonConfig",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/contracts",
    "query": [
      "lifecycle",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/contracts/enrollmentGoals",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/monitoring/capacity",
    "query": [
      "org",
      "group",
      "lifecycle",
      "minUtilization",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/monitoring/capacity/{contractId}/nth-shipment",
    "query": [
      "n"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/monitoring/queue",
    "query": [
      "org",
      "group"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/monitoring/throughput",
    "query": [
      "start",
      "end",
      "granularity"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/org",
    "query": [
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/org/{orgId}",
    "query": []
  },
  {
    "path": "/api/v1/ContractManagement/org/{orgId}/contracts",
    "query": [
      "lifecycle",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/reports/billing/export/{type}",
    "query": [
      "month",
      "year",
      "format"
    ]
  },
  {
    "path": "/api/v1/ContractManagement/reports/billing/stats",
    "query": [
      "month",
      "year"
    ]
  },
  {
    "path": "/api/v1/Contractor",
    "query": []
  },
  {
    "path": "/api/v1/Contractor/paginated",
    "query": [
      "limit",
      "lastId"
    ]
  },
  {
    "path": "/api/v1/Contractor/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Contractor/{id}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/v1/Contractor/{id}/homeowners",
    "query": [
      "limit",
      "lastUserId"
    ]
  },
  {
    "path": "/api/v1/Customers/{groupId}/{userId}/{enrollmentId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/CancelledSearchSites",
    "query": [
      "searchText",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/DeviceMetrics/DevicesByState",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/EfhSitesOnly",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/FinanceProgramMetrics/EnrollmentsAndShipments",
    "query": [
      "groupCategoryIds"
    ]
  },
  {
    "path": "/api/v1/Dashboard/FinanceProgramMetrics/Summary",
    "query": [
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Dashboard/GetAllFireReviewStatusSites",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/GetBillingActivationsByDate/{date}",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/GetBillingCancellationsByDate/{date}",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/GetDevicesBySiteId/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/GetElectricalFireHazardBySerialNumber/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/GetNavigatorParameters",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/GetNavigatorSearchResults",
    "query": [
      "searchParameter",
      "groupId",
      "isStrictEmailSearch"
    ]
  },
  {
    "path": "/api/v1/Dashboard/GetSummaryTable",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/GetSummaryTableFleetMetrics",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/GetUtilityFireHazardBySiteId/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/HomeYears",
    "query": [
      "groupId",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Dashboard/ProductMetrics/D2CMetrics",
    "query": [
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Dashboard/ProductMetrics/OrgMetrics",
    "query": [
      "groupId",
      "startDate",
      "endDate",
      "contractId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/ProgramMetrics/Scm",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/ProgramMetrics/Summary",
    "query": [
      "sinceDate"
    ]
  },
  {
    "path": "/api/v1/Dashboard/SearchSites",
    "query": [
      "searchText",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/SiteIdentifiers",
    "query": [
      "macAddress",
      "serialNumber",
      "enrollmentId",
      "siteId",
      "subscriptionId",
      "userId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/UfhSitesOnly",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/cancellationReport",
    "query": [
      "startDateUtc",
      "endDateUtc",
      "groupId",
      "cancellationReason"
    ]
  },
  {
    "path": "/api/v1/Dashboard/cancellationsByReason",
    "query": [
      "startDateUtc",
      "endDateUtc",
      "groupId",
      "cancellationReason"
    ]
  },
  {
    "path": "/api/v1/Dashboard/cancelled",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/cancelled/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/cancelledDevice/{groupId}/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/cancelledDuringHazard",
    "query": [
      "startDateUtc",
      "endDateUtc",
      "groupId",
      "cancellationReason"
    ]
  },
  {
    "path": "/api/v1/Dashboard/clusterReview",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/dataUsage",
    "query": [
      "serialNumber",
      "userId",
      "days"
    ]
  },
  {
    "path": "/api/v1/Dashboard/deliveryToInstall/delivered/{year}/{month}/{day}",
    "query": [
      "groupId",
      "shippingStateProvince",
      "days"
    ]
  },
  {
    "path": "/api/v1/Dashboard/deliveryToInstall/ordered/{year}/{month}/{day}",
    "query": [
      "groupId",
      "shippingStateProvince",
      "days"
    ]
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsDaily",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsDaily/{groupId}",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsDaily/{groupId}/{year}/{month}",
    "query": [
      "state"
    ]
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsDailyCumulative",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsDailyCumulative/{groupId}",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsDailyCumulative/{groupId}/{year}/{month}",
    "query": [
      "state"
    ]
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsLastUpdated/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsMonthly/{groupId}",
    "query": [
      "state"
    ]
  },
  {
    "path": "/api/v1/Dashboard/enrollmentMetricsMonthlyCumulative/{groupId}",
    "query": [
      "state"
    ]
  },
  {
    "path": "/api/v1/Dashboard/failedInstallCohorts",
    "query": [
      "groupId",
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/v1/Dashboard/failedInstalls",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/v1/Dashboard/fleetMetrics",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/v1/Dashboard/fleetMetrics/{groupId}",
    "query": [
      "startDateUtc",
      "endDateUtc"
    ]
  },
  {
    "path": "/api/v1/Dashboard/fleetMetrics/{groupId}/{year}/{month}/{day}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/internal",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/internal/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/kml",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/kml/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/programdata/{context}",
    "query": [
      "groupId",
      "startDate",
      "endDate",
      "state",
      "shipmentReason",
      "activated"
    ]
  },
  {
    "path": "/api/v1/Dashboard/sites/{siteId}",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Dashboard/users/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/Dashboard/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/DataShareWebhook/group/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/DataShareWebhook/group/{groupId}/event/{eventType}",
    "query": []
  },
  {
    "path": "/api/v1/DataShareWebhook/group/{groupId}/webhook/{webhookId}/errors",
    "query": []
  },
  {
    "path": "/api/v1/DataShareWebhook/group/{groupId}/webhookidswitherrors",
    "query": []
  },
  {
    "path": "/api/v1/DataShareWebhook/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Datafeed/deviceDataSummary",
    "query": [
      "siteId",
      "serialNumber",
      "wifiMacAddress",
      "reviewLimit",
      "annotationsLimit",
      "commentLimit",
      "notificationLimit",
      "picturesLimit"
    ]
  },
  {
    "path": "/api/v1/Datafeed/deviceLocations",
    "query": [
      "groupId",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/Datafeed/devices",
    "query": [
      "limit",
      "offset",
      "all"
    ]
  },
  {
    "path": "/api/v1/Datafeed/groupSummary",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Datafeed/siteDetails",
    "query": [
      "siteId"
    ]
  },
  {
    "path": "/api/v1/Datafeed/siteIds",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Datafeed/userIds",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Datafeed/weeklyReportOptOuts",
    "query": []
  },
  {
    "path": "/api/v1/DeviceRegistration/details/{serialNumber}/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Devices",
    "query": [
      "socSerialNumber",
      "wifiMacAddress",
      "pcbId"
    ]
  },
  {
    "path": "/api/v1/Devices/cancelled",
    "query": []
  },
  {
    "path": "/api/v1/Devices/installHistory",
    "query": [
      "serialNumber",
      "userId"
    ]
  },
  {
    "path": "/api/v1/Devices/offline",
    "query": [
      "limit",
      "lastSerialNumber",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Devices/offlineDevices",
    "query": []
  },
  {
    "path": "/api/v1/Devices/onlineDeviceStatistic",
    "query": [
      "cutOffTimestamp"
    ]
  },
  {
    "path": "/api/v1/Devices/pauseEmail",
    "query": []
  },
  {
    "path": "/api/v1/Devices/pauseEmail/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/Devices/rawData",
    "query": []
  },
  {
    "path": "/api/v1/Devices/rawDataOverride",
    "query": []
  },
  {
    "path": "/api/v1/Devices/rebootNeeded",
    "query": [
      "hours"
    ]
  },
  {
    "path": "/api/v1/Devices/reviewLevel",
    "query": [
      "minLevel",
      "maxLevel",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/Devices/reviewLevels",
    "query": [
      "level",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/Devices/search",
    "query": [
      "searchTerm",
      "limit"
    ]
  },
  {
    "path": "/api/v1/Devices/site/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Devices/suspendedSensors/{groupId}",
    "query": [
      "validTimestamp"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}",
    "query": [
      "userId"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/GetCircuitName/owner/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/fireAlgorithmOutput",
    "query": [
      "numDays"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/powerQuality",
    "query": [
      "userId",
      "localDate"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/powerQuality/dateRange",
    "query": [
      "userId",
      "localStartDateTime",
      "localEndDateTime"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/powerQualitySummary",
    "query": [
      "userId",
      "year",
      "month"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/qualityMetrics",
    "query": []
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/rawDataSystemMetrics",
    "query": [
      "historyLimit",
      "daysOfHistory",
      "minutesInterval"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/reviewStatus",
    "query": [
      "historyLimit"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/systemMetrics",
    "query": [
      "historyLimit",
      "daysOfHistory",
      "minutesInterval"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/version",
    "query": []
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/voltage",
    "query": [
      "userId",
      "localDate"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/voltage/dailySummary",
    "query": [
      "userId"
    ]
  },
  {
    "path": "/api/v1/Devices/{serialNumber}/voltage/dateRange",
    "query": [
      "userId",
      "localStartDateTime",
      "localEndDateTime"
    ]
  },
  {
    "path": "/api/v1/Efh/annotation",
    "query": [
      "serialNumber",
      "limit",
      "startDate",
      "endDate",
      "excludeUserIds",
      "includeUserIds"
    ]
  },
  {
    "path": "/api/v1/Efh/annotation/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Efh/comment",
    "query": [
      "serialNumber",
      "limit",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Efh/comment/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Efh/level/history",
    "query": [
      "startDate",
      "endDate",
      "minLevel",
      "maxLevel"
    ]
  },
  {
    "path": "/api/v1/Efh/metrics/r2e",
    "query": [
      "startDate",
      "endDate",
      "minLevel",
      "maxLevel",
      "includeUpdatedByIds"
    ]
  },
  {
    "path": "/api/v1/Efh/notificationToggle/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/Efh/status",
    "query": [
      "minLevel",
      "maxLevel",
      "hours",
      "limit",
      "offset",
      "caseManagerId"
    ]
  },
  {
    "path": "/api/v1/Efh/status/history",
    "query": [
      "minLevel"
    ]
  },
  {
    "path": "/api/v1/Efh/status/history/caseManager/{caseManagerId}",
    "query": []
  },
  {
    "path": "/api/v1/Efh/status/latest",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/v1/Efh/status/{serialNumber}",
    "query": [
      "limit",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Efh/status/{serialNumber}/{timestampUtc}",
    "query": []
  },
  {
    "path": "/api/v1/EmailReport/timeframes",
    "query": []
  },
  {
    "path": "/api/v1/EmailReport/timeframes/{userId}/{serialNumber}/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/EmailReport/user/{userId}",
    "query": [
      "serialNumber",
      "week"
    ]
  },
  {
    "path": "/api/v1/Enrollment",
    "query": [
      "serialNumber",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/Enrollment/Group/{groupId}",
    "query": [
      "partnerId"
    ]
  },
  {
    "path": "/api/v1/Enrollment/Group/{groupId}/Installs",
    "query": [
      "partnerId"
    ]
  },
  {
    "path": "/api/v1/Enrollment/History/{enrollmentId}",
    "query": []
  },
  {
    "path": "/api/v1/Enrollment/Pending/{groupId}",
    "query": [
      "isEligible",
      "confirmedIneligible",
      "consistentRead"
    ]
  },
  {
    "path": "/api/v1/Enrollment/delayedShipments",
    "query": [
      "limit",
      "lastId"
    ]
  },
  {
    "path": "/api/v1/Enrollment/enrollmentCohorts/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/Enrollment/failed",
    "query": [
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/Enrollment/hqEnrollments",
    "query": []
  },
  {
    "path": "/api/v1/Enrollment/order/{orderId}",
    "query": [
      "fulfillmentProvider"
    ]
  },
  {
    "path": "/api/v1/Enrollment/status/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Enrollment/zendesk-webhook/enrollmentData/{ticketId}",
    "query": []
  },
  {
    "path": "/api/v1/Enrollment/zendesk-webhook/hold-order/{ticketId}",
    "query": []
  },
  {
    "path": "/api/v1/Enrollment/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Eula/LatestEulaAccepted/{userId}",
    "query": [
      "eulaType"
    ]
  },
  {
    "path": "/api/v1/Eula/LatestVersion",
    "query": [
      "eulaType"
    ]
  },
  {
    "path": "/api/v1/Events/Exports/EarliestMonthStored/Partner/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/Events/Exports/GeneratePresignedLinks/Partner/{groupId}",
    "query": [
      "month"
    ]
  },
  {
    "path": "/api/v1/Events/GetPowerQualityEvents/{serialNumber}",
    "query": [
      "userId",
      "groupId",
      "endDateLocal",
      "startDateLocal",
      "severity"
    ]
  },
  {
    "path": "/api/v1/Events/Grid",
    "query": [
      "startDate",
      "endDate",
      "type"
    ]
  },
  {
    "path": "/api/v1/Events/Notifications/{serialNumber}",
    "query": [
      "userId",
      "siteId",
      "endDateLocal",
      "startDateLocal",
      "excludeCleared"
    ]
  },
  {
    "path": "/api/v1/Events/{serialNumber}",
    "query": [
      "userId",
      "localDate",
      "severity"
    ]
  },
  {
    "path": "/api/v1/FireSafetyTeam/teams",
    "query": []
  },
  {
    "path": "/api/v1/FireSafetyTeam/teams/people",
    "query": []
  },
  {
    "path": "/api/v1/FireSafetyTeam/teams/people/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/FireSafetyTeam/teams/{id}",
    "query": []
  },
  {
    "path": "/api/v1/FrozenPipe",
    "query": []
  },
  {
    "path": "/api/v1/FrozenPipe/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/FrozenPipe/{serialNumber}/currentHistory",
    "query": []
  },
  {
    "path": "/api/v1/FrozenPipe/{serialNumber}/fprSurveySent",
    "query": []
  },
  {
    "path": "/api/v1/FrozenPipe/{serialNumber}/history",
    "query": [
      "historyAfterUtc",
      "historyBeforeUtc"
    ]
  },
  {
    "path": "/api/v1/FrozenPipe/{serialNumber}/latestNotifications/{notificationType}",
    "query": []
  },
  {
    "path": "/api/v1/FrozenPipe/{serialNumber}/monitorData",
    "query": []
  },
  {
    "path": "/api/v1/GeoLocation/ip",
    "query": [
      "userId"
    ]
  },
  {
    "path": "/api/v1/GroupCategory",
    "query": []
  },
  {
    "path": "/api/v1/GroupCategory/{groupCategoryId}",
    "query": []
  },
  {
    "path": "/api/v1/GroupFeatures/{context}",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/GroupFeatures/{context}/groups",
    "query": [
      "feature"
    ]
  },
  {
    "path": "/api/v1/Groups",
    "query": [
      "excludeHidden"
    ]
  },
  {
    "path": "/api/v1/Groups/domain/users/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/Groups/domain/{value}",
    "query": []
  },
  {
    "path": "/api/v1/Groups/domain/{value}/users",
    "query": []
  },
  {
    "path": "/api/v1/Groups/superUserGroup/isUserAdmin/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/Groups/{groupId}/Users/{userId}/Role",
    "query": []
  },
  {
    "path": "/api/v1/Groups/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Groups/{id}/devices/count",
    "query": []
  },
  {
    "path": "/api/v1/Groups/{id}/logos",
    "query": []
  },
  {
    "path": "/api/v1/Groups/{id}/users",
    "query": [
      "role"
    ]
  },
  {
    "path": "/api/v1/Groups/{id}/usersWithRoles",
    "query": [
      "role"
    ]
  },
  {
    "path": "/api/v1/Groups/{parentId}/childOrgs",
    "query": []
  },
  {
    "path": "/api/v1/Identity/current",
    "query": []
  },
  {
    "path": "/api/v1/Identity/usage/checkpoint",
    "query": []
  },
  {
    "path": "/api/v1/Identity/user/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/InternalReporting/TotalTingIntervals",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/v1/InternalReporting/TotalTingYearsHistorical",
    "query": []
  },
  {
    "path": "/api/v1/InternalReporting/TotalTingYearsSum",
    "query": []
  },
  {
    "path": "/api/v1/InternalReporting/programActivity",
    "query": [
      "start",
      "end",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/InternalReporting/provisioning",
    "query": [
      "provisioningStartTime",
      "provisioningEndTime"
    ]
  },
  {
    "path": "/api/v1/InternalReporting/sfpa",
    "query": [
      "start",
      "end"
    ]
  },
  {
    "path": "/api/v1/Locations/fips6/{fips6}",
    "query": []
  },
  {
    "path": "/api/v1/Locations/sensors",
    "query": [
      "mac"
    ]
  },
  {
    "path": "/api/v1/Locations/sensors/boundingBox",
    "query": [
      "north",
      "south",
      "east",
      "west"
    ]
  },
  {
    "path": "/api/v1/Locations/sensors/closest/{latitude}/{longitude}",
    "query": [
      "limit"
    ]
  },
  {
    "path": "/api/v1/Locations/ugc/{ugc}",
    "query": []
  },
  {
    "path": "/api/v1/Messaging/jwt/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/News/stories",
    "query": [
      "userId"
    ]
  },
  {
    "path": "/api/v1/News/stories/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/Notifications/badgeCount/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/Notifications/history/{userId}",
    "query": [
      "sentStartUtc",
      "sentEndUtc",
      "excludeStatuses",
      "excludeCleared"
    ]
  },
  {
    "path": "/api/v1/Notifications/latest/{serialNumber}",
    "query": [
      "eventType"
    ]
  },
  {
    "path": "/api/v1/ParticipationAgreement/{serialNumber}/{groupId}",
    "query": []
  },
  {
    "path": "/api/v1/Pictures",
    "query": [
      "wifiMacAddress"
    ]
  },
  {
    "path": "/api/v1/Pictures/history",
    "query": [
      "hours"
    ]
  },
  {
    "path": "/api/v1/Pictures/user/{userId}",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/v1/Pictures/{s3Bucket}/{s3Key}",
    "query": [
      "userId"
    ]
  },
  {
    "path": "/api/v1/PowerInsights/Plans",
    "query": []
  },
  {
    "path": "/api/v1/PowerInsights/Plans/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/PowerInsights/coverage",
    "query": [
      "latitude",
      "longitude"
    ]
  },
  {
    "path": "/api/v1/PowerInsights/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/PowerQuality/GetAllReviews",
    "query": [
      "statusList"
    ]
  },
  {
    "path": "/api/v1/PowerQuality/reviews",
    "query": [
      "status"
    ]
  },
  {
    "path": "/api/v1/PowerQuality/reviews/{siteId}/history",
    "query": [
      "historyLimit"
    ]
  },
  {
    "path": "/api/v1/Returns/enrollmentId/{enrollmentId}",
    "query": []
  },
  {
    "path": "/api/v1/Returns/search",
    "query": [
      "searchText"
    ]
  },
  {
    "path": "/api/v1/Returns/{rmaId}",
    "query": []
  },
  {
    "path": "/api/v1/Returns/{siteId}/{userId}/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/ReviewStatusSnapshot/Search",
    "query": [
      "serialNumber",
      "efhStatus",
      "ufhStatus",
      "startDate",
      "endDate",
      "afterId",
      "limit"
    ]
  },
  {
    "path": "/api/v1/ReviewStatusSnapshot/id/{snapshotId}",
    "query": []
  },
  {
    "path": "/api/v1/ReviewStatusSnapshot/serial/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/Attachment/File/{s3Bucket}/{s3Key}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/Attachment/Metadata/{caseId}/{attachmentType}",
    "query": [
      "dateElectricianVisit"
    ]
  },
  {
    "path": "/api/v1/Saves/Attachment/Thumbnail/{s3Bucket}/{s3Key}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/Attachment/Zip/{caseId}/{attachmentType}",
    "query": [
      "dateElectricianVisit"
    ]
  },
  {
    "path": "/api/v1/Saves/Reports/SavesByCaseManager",
    "query": [
      "startDate",
      "endDate",
      "level",
      "caseManagerId"
    ]
  },
  {
    "path": "/api/v1/Saves/Reports/SavesByHazardType",
    "query": [
      "groupId",
      "hazardType"
    ]
  },
  {
    "path": "/api/v1/Saves/Reports/SavesByResolveDate",
    "query": [
      "groupId",
      "hazardResolveDate"
    ]
  },
  {
    "path": "/api/v1/Saves/Reports/Search",
    "query": [
      "SearchTerm",
      "StateProvince",
      "GroupId",
      "HazardType",
      "Limit",
      "Offset",
      "OrderBy",
      "InstallDate",
      "InstallDateStart",
      "InstallDateEnd",
      "DateHazardMitigationInitiated",
      "DateHazardMitigationInitiatedStart",
      "DateHazardMitigationInitiatedEnd",
      "DateHazardResolved",
      "DateHazardResolvedStart",
      "DateHazardResolvedEnd"
    ]
  },
  {
    "path": "/api/v1/Saves/attachment/Metadata/{caseId}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/v1/Saves/efh/{serialNumber}/{timestampUtc}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/history",
    "query": [
      "startDate",
      "endDate",
      "managerReview",
      "submit",
      "reportToPartner",
      "limit",
      "lastId"
    ]
  },
  {
    "path": "/api/v1/Saves/metrics/caseManager/{managerId}",
    "query": [
      "caseManagerId",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Saves/mitigationVisit/schedulingRequest/{schedulingRequestId}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/mitigationVisit/{caseId}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/mitigationVisit/{caseId}/{dateElectricianVisit}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/v1/Saves/mitigationVisits",
    "query": [
      "startDate",
      "endDate",
      "limit",
      "lastCaseId",
      "lastDateElectricianVisit"
    ]
  },
  {
    "path": "/api/v1/Saves/site/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/tingCreditRemaining",
    "query": [
      "serialNumber",
      "siteId",
      "rootSubscriptionId"
    ]
  },
  {
    "path": "/api/v1/Saves/ufh/{siteId}/{timestampUtc}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/{caseId}",
    "query": []
  },
  {
    "path": "/api/v1/Saves/{caseId}/history",
    "query": [
      "limit",
      "lastHistoryId"
    ]
  },
  {
    "path": "/api/v1/Saves/{s3Bucket}/{s3Key}",
    "query": []
  },
  {
    "path": "/api/v1/Sites",
    "query": [
      "userId",
      "groupId",
      "wifiMacAddress",
      "limit",
      "offset"
    ]
  },
  {
    "path": "/api/v1/Sites/Device/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/Sites/GetSiteById/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Sites/Group/{groupId}",
    "query": [
      "limit",
      "offset",
      "activatedSitesOnly"
    ]
  },
  {
    "path": "/api/v1/Sites/LastSite/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Sites/attom/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Sites/fips6/{fips6}",
    "query": []
  },
  {
    "path": "/api/v1/Sites/polygon",
    "query": [
      "polygonWkt"
    ]
  },
  {
    "path": "/api/v1/Sites/ugc/{ugc}",
    "query": []
  },
  {
    "path": "/api/v1/Sites/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Sites/{siteId}/History",
    "query": []
  },
  {
    "path": "/api/v1/Sites/{siteId}/UtilityProviderSuggestions",
    "query": [
      "includeHoldingCompany"
    ]
  },
  {
    "path": "/api/v1/SocialSharing/Notification/Image/{requestId}",
    "query": [
      "title",
      "text"
    ]
  },
  {
    "path": "/api/v1/SocialSharing/Notification/{notificationId}/user/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/SocialSharing/Static/{contentType}",
    "query": []
  },
  {
    "path": "/api/v1/SocialSharing/Static/{contentType}/user/{userId}",
    "query": []
  },
  {
    "path": "/api/v1/Support/openTickets/{email}",
    "query": [
      "zendeskClientType"
    ]
  },
  {
    "path": "/api/v1/Telemetry/DeviceTTPMetricsByMacAddress/{macAddress}",
    "query": []
  },
  {
    "path": "/api/v1/Telemetry/GetDeviceTelemetryByMacAddress/{macAddress}",
    "query": []
  },
  {
    "path": "/api/v1/Telemetry/GetDeviceTelemetryBySerialNumber/{serialNumber}",
    "query": []
  },
  {
    "path": "/api/v1/Telemetry/onlineStatus/{macAddress}",
    "query": []
  },
  {
    "path": "/api/v1/TingEvents/events",
    "query": [
      "startDate",
      "endDate",
      "includeResolved"
    ]
  },
  {
    "path": "/api/v1/TingEvents/events/{eventId}",
    "query": []
  },
  {
    "path": "/api/v1/TingFire",
    "query": []
  },
  {
    "path": "/api/v1/TingFire/TingImage",
    "query": [
      "key"
    ]
  },
  {
    "path": "/api/v1/TingFire/TingImageNames",
    "query": []
  },
  {
    "path": "/api/v1/TingFire/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/TingPayments/BySubscriptionId/{subscriptionId}",
    "query": [
      "limit"
    ]
  },
  {
    "path": "/api/v1/TingPayments/Search",
    "query": [
      "searchTerm",
      "activeOnly"
    ]
  },
  {
    "path": "/api/v1/Ufh/annotation",
    "query": [
      "siteId",
      "limit",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Ufh/annotation/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Ufh/comment",
    "query": [
      "siteId",
      "limit",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Ufh/comment/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Ufh/engagement/current/{userId}/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Ufh/engagement/{userId}/{siteId}",
    "query": [
      "limit"
    ]
  },
  {
    "path": "/api/v1/Ufh/level/history",
    "query": [
      "startDate",
      "endDate",
      "minLevel",
      "maxLevel"
    ]
  },
  {
    "path": "/api/v1/Ufh/notificationToggle/{siteId}",
    "query": []
  },
  {
    "path": "/api/v1/Ufh/status",
    "query": [
      "minLevel",
      "maxLevel",
      "hours",
      "limit",
      "offset",
      "caseManagerId"
    ]
  },
  {
    "path": "/api/v1/Ufh/status/history",
    "query": [
      "minLevel"
    ]
  },
  {
    "path": "/api/v1/Ufh/status/history/caseManager/{caseManagerId}",
    "query": []
  },
  {
    "path": "/api/v1/Ufh/status/latest",
    "query": [
      "siteId"
    ]
  },
  {
    "path": "/api/v1/Ufh/status/{siteId}",
    "query": [
      "limit",
      "startDate",
      "endDate"
    ]
  },
  {
    "path": "/api/v1/Ufh/status/{siteId}/{timestampUtc}",
    "query": []
  },
  {
    "path": "/api/v1/Users",
    "query": [
      "serialNumber",
      "searchTerm"
    ]
  },
  {
    "path": "/api/v1/Users/Cognito",
    "query": []
  },
  {
    "path": "/api/v1/Users/Cognito/search",
    "query": [
      "searchTerm",
      "searchAttribute",
      "userPool",
      "prefixMatch"
    ]
  },
  {
    "path": "/api/v1/Users/offlineUsers",
    "query": [
      "requestDate"
    ]
  },
  {
    "path": "/api/v1/Users/pauseFailedInstallReminders/{email}",
    "query": []
  },
  {
    "path": "/api/v1/Users/pauseInstallationReminders/{email}",
    "query": []
  },
  {
    "path": "/api/v1/Users/roles",
    "query": []
  },
  {
    "path": "/api/v1/Users/settings/ndiEnabled",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/v1/Users/{id}",
    "query": []
  },
  {
    "path": "/api/v1/Users/{id}/conditions",
    "query": []
  },
  {
    "path": "/api/v1/Users/{userId}/roles",
    "query": []
  },
  {
    "path": "/api/v1/enrollment/{enrollmentId}/statusSummary",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/internal/deployments/current",
    "query": []
  },
  {
    "path": "/api/v1/internal/deployments/historical",
    "query": []
  },
  {
    "path": "/api/v1/provisioning/macaddress/blocks",
    "query": []
  },
  {
    "path": "/api/v1/provisioning/macaddress/blocks/{blockId}",
    "query": []
  },
  {
    "path": "/api/v1/scm/contract/allocations/get",
    "query": [
      "contractId"
    ]
  },
  {
    "path": "/api/v1/scm/contract/enrollmentGoalCounts",
    "query": [
      "contractId",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/scm/contract/enrollmentGoals",
    "query": [
      "groupId"
    ]
  },
  {
    "path": "/api/v1/scm/contract/get",
    "query": [
      "onlyContractGroups"
    ]
  },
  {
    "path": "/api/v1/scm/contract/hierarchy/get",
    "query": [
      "contractId"
    ]
  },
  {
    "path": "/api/v1/scm/contract/overrides/get",
    "query": [
      "contractId"
    ]
  },
  {
    "path": "/api/v1/scm/contract/summary",
    "query": []
  },
  {
    "path": "/api/v1/scm/enrollment/missing/view",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/v1/scm/error/view",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/v1/scm/event/view",
    "query": [
      "orderId"
    ]
  },
  {
    "path": "/api/v1/scm/job/view",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/v1/scm/logistics/view",
    "query": [
      "orderId"
    ]
  },
  {
    "path": "/api/v1/scm/logisticsPartner/get",
    "query": []
  },
  {
    "path": "/api/v1/scm/order/view",
    "query": [
      "searchText",
      "limit"
    ]
  },
  {
    "path": "/api/v1/scm/order/warranty/view",
    "query": [
      "searchText",
      "limit"
    ]
  },
  {
    "path": "/api/v1/scm/rsf/inventory/view",
    "query": []
  },
  {
    "path": "/api/v1/scm/shipments/delayed/view",
    "query": [
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/v1/scm/sku/get",
    "query": []
  },
  {
    "path": "/api/v1/scm/tax/summary",
    "query": [
      "startDateTime",
      "endDateTime",
      "reportId",
      "paged",
      "pageSize",
      "pageOffset"
    ]
  },
  {
    "path": "/api/v1/scm/warehouse/get",
    "query": []
  },
  {
    "path": "/api/v1/subscriptions/ActiveSubscription",
    "query": [
      "serialNumber"
    ]
  },
  {
    "path": "/api/v1/subscriptions/EligibilityCheck/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/v1/subscriptions/GetSubscriptionHistory",
    "query": [
      "siteId",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/subscriptions/GetSubscriptionsNearExpiration",
    "query": [
      "groupId",
      "month",
      "year"
    ]
  },
  {
    "path": "/api/v1/subscriptions/GetSubscriptionsRenewalList",
    "query": [
      "groupId",
      "month",
      "year"
    ]
  },
  {
    "path": "/api/v1/subscriptions/Group/{groupId}/History/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/v1/subscriptions/History/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/v1/subscriptions/PartnerEligibilityReport",
    "query": [
      "groupId",
      "startDate",
      "endDate",
      "reasonCode"
    ]
  },
  {
    "path": "/api/v1/subscriptions/SubscriptionHistoryBySerialNumber",
    "query": [
      "serialNumber",
      "siteId",
      "groupId"
    ]
  },
  {
    "path": "/api/v1/subscriptions/eligibility/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/v1/subscriptions/sfpa/acceptancequeue",
    "query": [
      "limitDate"
    ]
  },
  {
    "path": "/api/v2/Customers/Search",
    "query": [
      "searchParameter",
      "searchContext",
      "groupId",
      "limit"
    ]
  },
  {
    "path": "/api/v2/Dashboard/GetBillingActivationsByDate/{date}",
    "query": [
      "groupId",
      "includeChildOrgs"
    ]
  },
  {
    "path": "/api/v2/Dashboard/Search",
    "query": [
      "searchParameter",
      "searchContext",
      "groupId",
      "limit"
    ]
  },
  {
    "path": "/api/v2/Dashboard/programdata/{context}",
    "query": [
      "groupId",
      "startDate",
      "endDate",
      "state",
      "shipmentReason",
      "activated",
      "warrantyActivated",
      "optOutStatus",
      "enrollmentType"
    ]
  },
  {
    "path": "/api/v2/Devices/RawDataControl/{serialNumber}",
    "query": [
      "type"
    ]
  },
  {
    "path": "/api/v2/Devices/RawDataControlList",
    "query": [
      "limit",
      "offset",
      "updatedSince"
    ]
  },
  {
    "path": "/api/v2/Devices/{serialNumber}/voltage",
    "query": [
      "userId",
      "localDate"
    ]
  },
  {
    "path": "/api/v2/Devices/{serialNumber}/voltage/dateRange",
    "query": [
      "userId",
      "localStartDateTime",
      "localEndDateTime"
    ]
  },
  {
    "path": "/api/v2/Enrollment/zendesk-webhook/enrollmentData/{ticketId}",
    "query": []
  },
  {
    "path": "/api/v2/Enrollment/zendesk-webhook/hold-order/{ticketId}",
    "query": []
  },
  {
    "path": "/api/v2/Locations/sensors",
    "query": [
      "mac"
    ]
  },
  {
    "path": "/api/v2/Saves/mitigationVisit/schedulingRequest/{schedulingRequestId}",
    "query": []
  },
  {
    "path": "/api/v2/Saves/mitigationVisit/{caseId}",
    "query": []
  },
  {
    "path": "/api/v2/Saves/mitigationVisits",
    "query": [
      "startDate",
      "endDate",
      "limit",
      "lastCaseId",
      "lastDateElectricianVisit",
      "dateFilterType"
    ]
  },
  {
    "path": "/api/v2/efh/status",
    "query": [
      "minLevel",
      "maxLevel",
      "hours",
      "limit",
      "offset",
      "caseManagerId"
    ]
  },
  {
    "path": "/api/v2/subscriptions/GetSubscriptionsRenewalList/{date}",
    "query": [
      "groupId",
      "includeChildOrgs"
    ]
  },
  {
    "path": "/api/v2/subscriptions/SFPACheck/{subscriptionId}",
    "query": []
  },
  {
    "path": "/api/v3/Devices/{serialNumber}/voltage/dateRange",
    "query": [
      "userId",
      "localStartDateTime",
      "localEndDateTime",
      "valuesPerHour"
    ]
  }
];
