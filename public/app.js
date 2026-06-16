angular.module('LicenseApp', [])
  .service('DataService', function($http) {
    this.getUtilizationData = function() {
      return $http.get('http://localhost:3000/api/utilization')
        .then(function(response) {
          return response.data;
        })
        .catch(function(error) {
          console.error("Error fetching data:", error);
          return [];
        });
    };
  })
  .component('dashboardGrid', {
    template: `
      <div class="row row-cols-1 row-cols-md-2 row-cols-xl-4 g-4 p-4">
        <div class="col" ng-repeat="software in $ctrl.softwareList track by software.id">
          <software-card software="software"></software-card>
        </div>
      </div>
    `,
    controller: function(DataService) {
      var $ctrl = this;
      $ctrl.softwareList = [];
      $ctrl.$onInit = function() {
        DataService.getUtilizationData().then(function(data) {
          $ctrl.softwareList = data;
        });
      };
    }
  })
  .component('softwareCard', {
    bindings: { software: '<' },
    template: `
      <div class="card h-100">
        <div class="card-header py-2 px-3">
          <span class="fw-bold fs-6 text-dark">{{ $ctrl.software.name }}</span>
        </div>
        <div class="card-body d-flex flex-column p-3">
          <div class="d-flex justify-content-between align-items-center mb-3 mt-1">
            <action-metrics software="$ctrl.software"></action-metrics>
            <semi-circle-gauge software="$ctrl.software"></semi-circle-gauge>
          </div>
          <div class="mt-auto">
            <stat-grid software="$ctrl.software"></stat-grid>
          </div>
        </div>
      </div>
    `
  })
  .component('actionMetrics', {
    bindings: { software: '<' },
    controller: function() {
      var $ctrl = this;
      $ctrl.$onInit = function() {
        $ctrl.currentPercent = Math.round(($ctrl.software.currentUsers / $ctrl.software.maxLicenses) * 100);
        $ctrl.delta = $ctrl.currentPercent - $ctrl.software.previousUtilizationPercent;
      };
      $ctrl.getAbsDelta = function() {
        return Math.abs($ctrl.delta);
      };
    },
    template: `
      <div class="d-flex flex-column justify-content-center">
        <div class="mb-2">
          <span class="badge" 
                ng-class="{'badge-soft-success': $ctrl.delta >= 0, 'badge-soft-danger': $ctrl.delta < 0}">
            <span ng-if="$ctrl.delta >= 0">↑</span><span ng-if="$ctrl.delta < 0">↓</span> {{ $ctrl.getAbsDelta() }}% vs last month
          </span>
        </div>
        <div>
          <span class="badge badge-soft-success" ng-if="$ctrl.currentPercent < 80">HEALTHY</span>
          <span class="badge badge-soft-warning" ng-if="$ctrl.currentPercent >= 80 && $ctrl.software.trueDenials === 0">WARNING: HIGH LOAD</span>
          <span class="badge badge-soft-danger" ng-if="$ctrl.software.trueDenials > 0">CRITICAL: USERS BLOCKED</span>
        </div>
      </div>
    `
  })
  .component('semiCircleGauge', {
    bindings: { software: '<' },
    controller: function() {
      var $ctrl = this;
      $ctrl.$onInit = function() {
        var current = $ctrl.software.currentUsers;
        var max = $ctrl.software.maxLicenses;
        var denials = $ctrl.software.trueDenials;

        var totalScale = Math.max(max, current + denials);
        if (totalScale === 0) totalScale = 1;

        var percentUsed = (current / totalScale) * 100;
        var percentDenials = (denials / totalScale) * 100;

        $ctrl.usedPercent = Math.round((current / max) * 100);
        $ctrl.isOverflow = denials > 0;
        
        // Arc length = pi * radius (radius is 40)
        $ctrl.circumference = 125.66;
        $ctrl.usedLength = $ctrl.circumference * (percentUsed / 100);
        $ctrl.usedOffset = $ctrl.circumference - $ctrl.usedLength;

        if ($ctrl.isOverflow) {
            $ctrl.denialLength = $ctrl.circumference * (percentDenials / 100);
            $ctrl.denialOffset = -$ctrl.usedLength;
        }
      };

      $ctrl.getColor = function() {
        if ($ctrl.usedPercent >= 80) return '#f59e0b'; // Orange
        return '#10b981'; // Green
      };

      $ctrl.getTextColor = function() {
        if ($ctrl.isOverflow) return '#ef4444'; // Red
        if ($ctrl.usedPercent >= 80) return '#f59e0b'; // Orange
        return '#10b981'; // Green
      };
    },
    template: `
      <div class="gauge-container">
        <svg viewBox="0 0 100 55" class="gauge-svg">
          <!-- Background Track -->
          <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#f1f5f9" stroke-width="12" stroke-linecap="round" />
          
          <!-- Used Segment -->
          <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="{{ $ctrl.getColor() }}" stroke-width="12" stroke-linecap="round" stroke-dasharray="{{ $ctrl.circumference }}" stroke-dashoffset="{{ $ctrl.usedOffset }}" />
          
          <!-- Denial Segment -->
          <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#ef4444" stroke-width="12" stroke-linecap="round" stroke-dasharray="{{ $ctrl.denialLength }} {{ $ctrl.circumference }}" stroke-dashoffset="{{ $ctrl.denialOffset }}" ng-if="$ctrl.isOverflow" />
        </svg>
        <div class="gauge-text tabular-nums" ng-style="{'color': $ctrl.getTextColor()}">
          {{ $ctrl.usedPercent }}%
        </div>
        <div class="gauge-label">
          Utilization
        </div>
      </div>
    `
  })
  .component('statGrid', {
    bindings: { software: '<' },
    template: `
      <div class="row text-center mt-2 pt-3 border-top" style="border-color: #f1f5f9 !important;">
        <div class="col-6 mb-2">
          <div class="stat-label mb-1">Current Users</div>
          <div class="text-dark fw-bold fs-5 tabular-nums">{{ $ctrl.software.currentUsers }}</div>
        </div>
        <div class="col-6 mb-2">
          <div class="stat-label mb-1">True Denials</div>
          <div class="fw-bold tabular-nums" ng-class="$ctrl.software.trueDenials > 0 ? 'text-danger fs-5' : 'text-dark fs-5'">{{ $ctrl.software.trueDenials }}</div>
        </div>
        <div class="col-6 mb-2">
          <div class="stat-label mb-1">Max Licenses</div>
          <div class="text-dark fw-bold fs-5 tabular-nums">{{ $ctrl.software.maxLicenses }}</div>
        </div>
        <div class="col-6 mb-2">
          <div class="stat-label mb-1">Issued (Last)</div>
          <div class="text-dark fw-bold fs-5 tabular-nums">{{ $ctrl.software.issuedLast }}</div>
        </div>
      </div>
    `
  });
