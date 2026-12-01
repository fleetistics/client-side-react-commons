import type { MissionContextDelta } from '@/client-side.Commons/dataLayer/open-api/models/MissionContextDelta';
import { UserEmergencyAlertStatus } from '@/client-side.Commons/dataLayer/model/user/user-emergency-alert-status';
import type { MissionContext,MissionContextChangeFlags } from './mission-context';

export function createEmptyMissionContext(): MissionContext {
    return {
        DbLastUpdate: 0,
        Users: new Map(),
        UserGpsDeviceIds: new Map(),
        GpsDeviceUserIds: new Map(),
        Privacies: new Map(),
        Alerts: new Map(),
        GpsStates: new Map(),
        Messages: [],
    };
}

/** Applies a delta in place. Map items are derived from GpsStates + membership + privacy +
 * users (labels), so any of those changing flags `mapItems` too. */
export function applyMissionContextDelta(context: MissionContext, delta: MissionContextDelta): MissionContextChangeFlags {
    const res: MissionContextChangeFlags = { members: false, mapItems: false, messages: false, primaryTarget: false };

    delta.MemberUsers?.forEach((m) => {
        if (m.UserId === undefined) return;
        const oldDeviceId = context.UserGpsDeviceIds.get(m.UserId);
        if (m.IsMember === false) {
            if (oldDeviceId !== undefined) {
                context.GpsDeviceUserIds.delete(oldDeviceId);
                context.GpsStates.delete(oldDeviceId);
            }
            context.UserGpsDeviceIds.delete(m.UserId);
            context.Alerts.delete(m.UserId);
            context.Privacies.delete(m.UserId);
            if (context.PrimaryTarget?.TargetUserId === m.UserId) {
                context.PrimaryTarget = undefined;
                res.primaryTarget = true;
            }
        } else if (m.GpsDeviceId !== undefined) {
            if (oldDeviceId !== undefined && oldDeviceId !== m.GpsDeviceId) context.GpsDeviceUserIds.delete(oldDeviceId);
            context.UserGpsDeviceIds.set(m.UserId, m.GpsDeviceId);
            context.GpsDeviceUserIds.set(m.GpsDeviceId, m.UserId);
        } else if (oldDeviceId === undefined) {
            context.UserGpsDeviceIds.set(m.UserId, -1); // member, no map pin yet
        }
        res.members = true;
        res.mapItems = true;
    });

    delta.Users?.forEach((u) => {
        if (u.Id === undefined) return;
        context.Users.set(u.Id, u);
        res.members = true;
        res.mapItems = true;
    });

    delta.UserLocationPrivacies?.forEach((p) => {
        if (p.UserId === undefined) return;
        context.Privacies.set(p.UserId, p);
        res.members = true;
        res.mapItems = true;
    });

    delta.UserEmergencyAlerts?.forEach((a) => {
        if (a.UserId === undefined) return;
        if (a.StatusId !== UserEmergencyAlertStatus.Active) context.Alerts.delete(a.UserId);
        else context.Alerts.set(a.UserId, a);
        res.members = true;
        res.mapItems = true;
    });

    if (delta.MissionPrimaryTargetUser) {
        context.PrimaryTarget = delta.MissionPrimaryTargetUser;
        res.primaryTarget = true;
        res.members = true;
        res.mapItems = true;
    }

    delta.GpsDeviceMapStates?.forEach((s) => {
        if (s.GpsDeviceId === undefined) return;
        context.GpsStates.set(s.GpsDeviceId, s);
        res.mapItems = true;
    });

    delta.UserMessages?.forEach((msg) => {
        const idx = context.Messages.findIndex((e) => e.Id === msg.Id);
        if (idx >= 0) context.Messages[idx] = msg;
        else context.Messages.push(msg);
        res.messages = true;
    });

    if (delta.DbLastUpdate !== undefined) context.DbLastUpdate = delta.DbLastUpdate;
    return res;
}
