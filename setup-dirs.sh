#!/bin/bash
cd "/d/gym crm"
mkdir -p src/app/api src/lib src/components src/hooks src/context src/types src/middleware
mkdir -p src/app/auth src/app/dashboard src/app/dashboard/overview src/app/dashboard/members src/app/dashboard/classes src/app/dashboard/bookings src/app/dashboard/payments src/app/dashboard/staff src/app/dashboard/reports src/app/dashboard/settings src/app/dashboard/subscription
echo "Directories created"
ls -d src/app/*/
