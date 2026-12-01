import { useEffect } from 'react';
import { UserSessionContext } from '@/client-side.Commons/userSession/userSessionContext';
import { MissionContextService } from '@/client-side.Commons/services/missions/missionContextService';

/**
 * Renders its children as is. On mount, a user with a company (UserSessionContext.CompanyId)
 * is assumed to be in a mission, so MissionContextService is started; a 410 from the server
 * (no active mission) stops it again and fires the MissionGone handler.
 */
export function CheckActiveMission(props: { children: React.ReactNode }) {
    useEffect(() => {
        if (UserSessionContext.CompanyId != undefined) MissionContextService.Start();
    }, []);

    return <>{props.children}</>;
}
