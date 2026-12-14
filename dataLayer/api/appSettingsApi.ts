import type { QueryCacheKey } from "@reduxjs/toolkit/query";
import ObjectUtils from "@/client-side.Commons/helpers/ObjectUtils";
import { LocalSettings } from "@/client-side.Impl/services/LocalSettings";
import { store } from "@/client-side.Commons/dataLayer/core/store";
import type { MutationState, QueryState } from "@/client-side.Commons/dataLayer/core/api";
import { apiSlice } from "@/client-side.Commons/dataLayer/core/apiSlice";

import { StaticAppSettings } from "@/client-side.Commons/lib/StaticAppSettings";
import { ClientSideInfoProvider } from "@/client-side.Commons/userSession/ClientSideInfoProvider";

import { BaseUserSettingsProvider } from "@/client-side.Impl/config/base-user-settings-provider";

   

type ClientAppUserSettings = {
    Settings: any,
    InstanceSettings?: any,
    SessionSettings?: any,
    LocalSettings?: any,
    ServerSettings?: any,
    BaseSettings?: any
}
export enum ClientAppUserSettings_AppLevel {
    Common = 1,
    App = 2,//default, null
    Platform = 3
}

const appSettingsApi = apiSlice/*.enhanceEndpoints({ addTagTypes: ['RawClientAppUserSettings'] })*/.injectEndpoints({
    endpoints: builder => ({
        getRawClientAppUserSettings: builder.query<ClientAppUserSettings, void>({
            async queryFn(_arg, _api, _extra, baseQuery) {
                try {
                    const tasks = [
                        baseQuery({
                            url: "users/me/settings",
                            method: 'GET',
                            params: {
                                clientApplicationId: ClientSideInfoProvider.GetInstance().ApplicationId,
                                clientDevicePlatformId: ClientSideInfoProvider.GetInstance().PlatformId
                            }
                        }),
                        LocalSettings.GetSettings(),
                        LocalSettings.GetSessionSettings()
                    ];
                    const results: any[] = await Promise.all<any>(tasks);
                    if (results![0].error) return { error: results[0].error };
                    //console.log("getRawClientAppUserSettings result", results)
                    const res = {
                        BaseSettings: BaseUserSettingsProvider.GetSettings(),
                        Settings: {},
                        InstanceSettings: {},
                        ServerSettings: {}
                    } as ClientAppUserSettings;
                    try {
                       // console.log("getRawClientAppUserSettings LocalSettings", results[1]);
                        if (results[1]) res.LocalSettings = JSON.parse(results[1]);
                    }
                    catch (error) {
                        res.LocalSettings = {};
                        console.error(`getRawClientAppUserSettings LocalSettings parsing failed `, error, results[1]);
                    }
                    try {
                        //console.log("getRawClientAppUserSettings SessionSettings", results[2]);
                        if (results[2]) {
                            let sessionSettings = JSON.parse(results[2]);
                            if (sessionSettings && typeof sessionSettings === 'object' ) {
                                res.SessionSettings = sessionSettings.settings || {};
                            }
                        }
                    }
                    catch (error) {
                        res.SessionSettings = {};
                        console.error(`getRawClientAppUserSettings SessionSettings parsing failed `, error, results[2]);
                    }
                    results![0].data.forEach((item: { Name: string, Value?: string }) => {
                        if (item.Value != undefined) {
                            try {
                                const val = JSON.parse(item.Value);
                               // console.log(`getRawClientAppUserSettings JSON.parse [${item.Value}] [${val}] typeof ${typeof val}`);
                                res.ServerSettings[item.Name] = val;
                                res.Settings[item.Name] = val;
                            }
                            catch (error) {
                                console.error(`getRawClientAppUserSettings parsing [${item.Value}] failed`, error);
                            }
                        }
                    });
                    if (res.LocalSettings) ObjectUtils.extendEntity(res.LocalSettings, res.Settings);
                    else res.LocalSettings = {};
                    if (res.SessionSettings) ObjectUtils.extendEntity(res.SessionSettings, res.Settings);
                    else res.SessionSettings = {};
                    //console.log("setAppUserSettings #1");
                    StaticAppSettings.setAppUserSettings(res.Settings);
                    StaticAppSettings.notifyAll();
                    return { data: res };
                }
                catch (error) {
                    console.error('getRawClientAppUserSettings error ', error);
                    throw error;
                }
            }

        }),
        saveInstanceSettings: builder.mutation<void, { name: string, value?: any }>({
            async queryFn(arg, api): Promise<any> {
                try {
                    api.dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings", undefined, request => {
                        //console.log('dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings"', JSON.stringify(request));
                        if (request) {
                            //console.log("arg", arg)
                            if (arg.value != undefined) {
                                request.Settings[arg.name] = arg.value;
                                request.InstanceSettings[arg.name] = arg.value;
                            }
                            else {
                                if (request.LocalSettings[arg.name] != undefined) request.Settings[arg.name] = request.LocalSettings[arg.name];
                                else if (request.SessionSettings[arg.name] != undefined) request.Settings[arg.name] = request.SessionSettings[arg.name];
                                else if (request.ServerSettings[arg.name] != undefined) request.Settings[arg.name] = request.ServerSettings[arg.name];
                                else if (request.BaseSettings[arg.name] != undefined) request.Settings[arg.name] = request.BaseSettings[arg.name];
                                else request.Settings[arg.name] = undefined;
                            }
                            //console.log("new settings", JSON.stringify(request))
                            //console.log("setAppUserSettings #2");
                            //console.log("saveInstanceSettings");
                            StaticAppSettings.setAppUserSettings(request.Settings);
                            StaticAppSettings.notifyPathChanged(arg.name);
                        }
                    }));
                    return { data: arg.name };
                }
                catch (error) {
                    console.error('saveInstanceSettings error ', error);
                    throw error;
                }
            }
        }),
        saveSessionSettings: builder.mutation<void, { name: string, value?: any }>({
            async queryFn(arg, api): Promise<any> {
                try {
                    //console.log('saveSessionSettings arg.curSettings ', JSON.stringify(arg.curSettings));
                    const curSettings = await api.dispatch(appSettingsApi.endpoints.getRawClientAppUserSettings.initiate()).unwrap();

                    const tmpSessionSettings = {
                        ...curSettings.SessionSettings
                    };
                    if (arg.value != undefined) tmpSessionSettings[arg.name] = arg.value;
                    else tmpSessionSettings[arg.name] = undefined;

                    await LocalSettings.SaveSessionSettings(JSON.stringify({
                        sessionId: 1,
                        settings: tmpSessionSettings
                    }));
                    //console.log('saveSessionSettings arg.curSettings after save', JSON.stringify(tmpSessionSettings));

                    api.dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings", undefined, request => {
                        //console.log('dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings"', JSON.stringify(request));
                        if (request) {
                            if (arg.value != undefined) {
                                request.Settings[arg.name] = arg.value;
                                request.SessionSettings = arg.value;
                                if (request.InstanceSettings[arg.name] != undefined) request.InstanceSettings[arg.name] = undefined;
                            }
                            else {
                                if (request.InstanceSettings[arg.name] != undefined) request.Settings[arg.name] = request.InstanceSettings[arg.name];
                                else if (request.LocalSettings[arg.name] != undefined) request.Settings[arg.name] = request.LocalSettings[arg.name];
                                else if (request.ServerSettings[arg.name] != undefined) request.Settings[arg.name] = request.ServerSettings[arg.name];
                                else if (request.BaseSettings[arg.name] != undefined) request.Settings[arg.name] = request.BaseSettings[arg.name];
                                else request.Settings[arg.name] = undefined;
                            }
                            request.SessionSettings = tmpSessionSettings;
                            //console.log("setAppUserSettings #3");
                            //console.log("saveSessionSettings");
                            StaticAppSettings.setAppUserSettings(request.Settings);
                            StaticAppSettings.notifyPathChanged(arg.name);
                        }
                    }));
                    return { data: arg.name };
                }
                catch (error) {
                    console.error('saveSessionSettings error ', error);
                    throw error;
                }
            }
        }),
        saveLocalSettings: builder.mutation<void, { name: string, value?: any }>({
            async queryFn(arg, api): Promise<any> {
                try {
                    const curSettings = await api.dispatch(appSettingsApi.endpoints.getRawClientAppUserSettings.initiate()).unwrap();

                    //console.log(`saveLocalSettings arg '${arg.name}'.curSettings `, JSON.stringify(curSettings));
                    let tmpSessionSettings: any = null;
                    const tmpLocalSettings = {
                        ...curSettings.LocalSettings
                    };
                    //console.log(`saveLocalSettings arg '${arg.name}'.curSettings #1`); 
                    if (arg.value !== undefined) {
                        tmpLocalSettings[arg.name] = arg.value;
                        if (curSettings.SessionSettings[arg.name] !== undefined) {
                            tmpSessionSettings = curSettings.SessionSettings;
                            tmpSessionSettings[arg.name] = undefined;
                            await LocalSettings.SaveSessionSettings(JSON.stringify(tmpSessionSettings));
                        }
                    }
                    else tmpLocalSettings[arg.name] = undefined;
                    //console.log(`saveLocalSettings arg '${arg.name}'.curSettings #2`); 

                    //console.log('LocalSettings.SaveSettings ', JSON.stringify(tmpLocalSettings));
                    await LocalSettings.SaveSettings(JSON.stringify(tmpLocalSettings));
                    //console.log('saveLocalSettings arg.curSettings after save', JSON.stringify(tmpLocalSettings));

                    //console.log("saveLocalSettings arg", arg)

                    api.dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings", undefined, request => {
                        //console.log(`dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings" (${arg.name})`, JSON.stringify(request));
                        //console.log("setAppUserSettings #4.0", request.Settings);
                        if (request) {
                            request.Settings = {...request.Settings};
                            //console.log("setAppUserSettings #4.1", request.Settings);
                            if (arg.value !== undefined) {
                                //console.log("setAppUserSettings #4.2", request.Settings);
                                request.Settings[arg.name] = arg.value;
                                if (tmpSessionSettings !== null) request.SessionSettings = tmpSessionSettings;
                                if (request.InstanceSettings[arg.name] !== undefined) request.InstanceSettings[arg.name] = undefined;
                            }
                            else {
                                //console.log("setAppUserSettings #4.3", request.Settings);
                                if (request.InstanceSettings[arg.name] !== undefined) request.Settings[arg.name] = request.InstanceSettings[arg.name];
                                else if (request.SessionSettings[arg.name] !== undefined) request.Settings[arg.name] = request.SessionSettings[arg.name];
                                else if (request.ServerSettings[arg.name] !== undefined) request.Settings[arg.name] = request.ServerSettings[arg.name];
                                else if (request.BaseSettings[arg.name] !== undefined) request.Settings[arg.name] = request.BaseSettings[arg.name];
                                else request.Settings[arg.name] = undefined;
                            }
                            request.LocalSettings = tmpLocalSettings;
                            //console.log(`dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings" (${arg.name}) #1`, JSON.stringify(request));
                            //console.log("setAppUserSettings #4", request.Settings);
                            //console.log("saveLocalSettings", request.Settings);
                            StaticAppSettings.setAppUserSettings(request.Settings);
                            StaticAppSettings.notifyPathChanged(arg.name);
                        }
                    }));
                    return { data: arg.name };
                }
                catch (error) {
                    console.error('saveLocalSettings error ', error);
                    throw error;
                }
            }
        }),
        saveServerSettings: builder.mutation<void, { name: string, value?: any, clientApplicationId?: number, clientDevicePlatformId?: number }>({
            query: data => ({
                url: "users/me/settings",
                method: 'PUT',
                body: {
                    name: data.name, value: JSON.stringify(data.value), clientApplicationId: data.clientApplicationId, clientDevicePlatformId: data.clientDevicePlatformId
                }
            }),
            async onQueryStarted(data, { dispatch, queryFulfilled }) {
                try {
                    // const tasks = [
                    //     queryFulfilled,
                    //     dispatch(appSettingsApi.endpoints.getRawClientAppUserSettings.initiate()).unwrap()
                    // ];

                    // const resultss: any[] = await Promise.all<any>(tasks);
                    //const results = await queryFulfilled;

                    await queryFulfilled;
                    const curSettings = await dispatch(appSettingsApi.endpoints.getRawClientAppUserSettings.initiate()).unwrap();

                    let tmpSessionSettings: any = null;
                    let tmpLocalSettings: any = null;
                    if (data.value != undefined) {
                        if (curSettings.SessionSettings[data.name] != undefined) {
                            tmpSessionSettings = curSettings.SessionSettings;
                            tmpSessionSettings[data.name] = undefined;
                            await LocalSettings.SaveSessionSettings(JSON.stringify(tmpSessionSettings));
                        }
                        if (curSettings.LocalSettings[data.name] != undefined) {
                            tmpLocalSettings = curSettings.LocalSettings;
                            tmpLocalSettings[data.name] = undefined;
                            await LocalSettings.SaveSettings(JSON.stringify(tmpLocalSettings));
                        }
                    }

                    //console.log('saveAppSettings queryFulfilled result ', result);
                    dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings", undefined, request => {
                        //console.log('dispatch(appSettingsApi.util.updateQueryData("getRawClientAppUserSettings"', JSON.stringify(request));
                        if (request) {
                            if (data.value != undefined) {
                                request.Settings[data.name] = data.value;
                                request.ServerSettings[data.name] = data.value;
                                if (tmpSessionSettings != null) request.SessionSettings = tmpSessionSettings;
                                if (tmpLocalSettings != null) request.LocalSettings = tmpLocalSettings;
                                if (request.InstanceSettings[data.name] != undefined) request.InstanceSettings[data.name] = undefined;
                            }
                            else {
                                request.ServerSettings[data.name] = undefined;
                                if (request.InstanceSettings[data.name] != undefined) request.Settings[data.name] = request.InstanceSettings[data.name];
                                else if (request.SessionSettings[data.name] != undefined) request.Settings[data.name] = request.SessionSettings[data.name];
                                else if (request.LocalSettings[data.name] != undefined) request.Settings[data.name] = request.LocalSettings[data.name];
                                else if (request.BaseSettings[data.name] != undefined) request.Settings[data.name] = request.BaseSettings[data.name];
                                else request.Settings[data.name] = undefined;
                            }
                            //console.log("setAppUserSettings #5");
                            //console.log("saveServerSettings");
                            StaticAppSettings.setAppUserSettings(request.Settings);
                            StaticAppSettings.notifyPathChanged(data.name);
                        }
                    }));
                }
                catch (error) {
                    console.error('saveServerSettings error ', error);
                }
            }
        })
    })
});

export function useSetAppSettings_onServer(): MutationState<{ name: string, value?: any, appLevel?: ClientAppUserSettings_AppLevel }, void> {
    const mut = appSettingsApi.endpoints.saveServerSettings.useMutation();
    return {
        trigger: data => mut[0]({
            ...data,
            clientApplicationId: ((data.appLevel ?? ClientAppUserSettings_AppLevel.App) > ClientAppUserSettings_AppLevel.Common ? ClientSideInfoProvider.GetInstance().ApplicationId : undefined),
            clientDevicePlatformId: ((data.appLevel ?? ClientAppUserSettings_AppLevel.App) > ClientAppUserSettings_AppLevel.App ? ClientSideInfoProvider.GetInstance().PlatformId : undefined)
        }), originalArgs: mut[1].originalArgs, isLoading: mut[1].isLoading, isError: mut[1].isError, isSuccess: mut[1].isSuccess, data: mut[1].data
    };
}
export function useSetAppSettings_onSession(): MutationState<{ name: string, value?: any }, void> {
    const mut = appSettingsApi.endpoints.saveSessionSettings.useMutation();
    return { trigger: data => mut[0](data), originalArgs: mut[1].originalArgs, isLoading: mut[1].isLoading, isError: mut[1].isError, isSuccess: mut[1].isSuccess, data: mut[1].data };
}
export function useSetAppSettings_onLocal(): MutationState<{ name: string, value?: any }, void> {
    const mut = appSettingsApi.endpoints.saveLocalSettings.useMutation();
    return { trigger: data => mut[0](data), originalArgs: mut[1].originalArgs, isLoading: mut[1].isLoading, isError: mut[1].isError, isSuccess: mut[1].isSuccess, data: mut[1].data };
}
export function useSetAppSettings_onInstance(): MutationState<{ name: string, value?: any }, void> {
    const mut = appSettingsApi.endpoints.saveInstanceSettings.useMutation();
    return { trigger: data => mut[0](data), originalArgs: mut[1].originalArgs, isLoading: mut[1].isLoading, isError: mut[1].isError, isSuccess: mut[1].isSuccess, data: mut[1].data };
}

enum SettingsTarget { Server, Session, Local, Instance };
type SetSettingsTask = {
    target: SettingsTarget,
    name: string,
    value?: any
}
const _queue: SetSettingsTask[] = [];

function processQueue() {
    const task = _queue.shift();
    if (!task) return;
    switch (task.target) {
        case SettingsTarget.Server:
            store.dispatch(appSettingsApi.endpoints.saveServerSettings.initiate({name: task.name, value: task.value}))
                .unwrap().catch(err => console.error("Settings update failed", err))
                .finally(processQueue);
            break;
        case SettingsTarget.Session:
            store.dispatch(appSettingsApi.endpoints.saveSessionSettings.initiate({name: task.name, value: task.value}))
                .unwrap().catch(err => console.error("Settings update failed", err))
                .finally(processQueue);
            break;
        case SettingsTarget.Local:
            store.dispatch(appSettingsApi.endpoints.saveLocalSettings.initiate({name: task.name, value: task.value}))
                .unwrap().catch(err => console.error("Settings update failed", err))
                .finally(processQueue);
            break;
        case SettingsTarget.Instance:
            store.dispatch(appSettingsApi.endpoints.saveInstanceSettings.initiate({name: task.name, value: task.value}))
                .unwrap().catch(err => console.error("Settings update failed", err))
                .finally(processQueue);
            break;
        default:
            break;
    }
}

function enqueueTask(settingsTask: SetSettingsTask) {
    _queue.push(settingsTask);
    if (_queue.length === 1) processQueue();
}

export async function setAppSettings_onServerAsync(name: string, value?: any) {
    await store.dispatch(appSettingsApi.endpoints.saveServerSettings.initiate({name: name, value: value})).unwrap();
}

export async function setAppSettings_onSessionAsync(name: string, value?: any) {
    await store.dispatch(appSettingsApi.endpoints.saveSessionSettings.initiate({name: name, value: value})).unwrap();
}

export async function setAppSettings_onLocalAsync(name: string, value?: any) {
    await store.dispatch(appSettingsApi.endpoints.saveLocalSettings.initiate({name: name, value: value})).unwrap();
}

export async function setAppSettings_onInstanceAsync(name: string, value?: any) {
    await store.dispatch(appSettingsApi.endpoints.saveInstanceSettings.initiate({name: name, value: value})).unwrap();
}

export function setAppSettings_onServerEnqueue(name: string, value?: any) {
    enqueueTask({target: SettingsTarget.Server, name, value});
}

export function setAppSettings_onSessionEnqueue(name: string, value?: any) {
    enqueueTask({target: SettingsTarget.Session, name, value});
}

export function setAppSettings_onLocalEnqueue(name: string, value?: any) {
    enqueueTask({target: SettingsTarget.Local, name, value});
}

export function setAppSettings_onInstanceEnqueue(name: string, value?: any) {
    enqueueTask({target: SettingsTarget.Instance, name, value});
}

/**
 * Forgets what the last person on this browser left behind: the local and session settings stores (one key per browser, they win
 * over the server values), the cached result of getRawClientAppUserSettings and the static mirror. Called on login and on logout
 * (userSessionApi.ts); the next read loads the signed-in user's settings. Only the existing LocalSettings methods are used:
 * "{}" reads back as empty (see getRawClientAppUserSettings). Instance settings are memory only and go with the page.
 */
export async function clearBrowserSettingsAsync(): Promise<void> {
    await LocalSettings.SaveSettings("{}");
    await LocalSettings.SaveSessionSettings("{}");
    // The query has no tags, so it is removed by its cache key (found by endpoint name, not built by hand). With the entry gone the next
    // hook that needs the settings runs queryFn again.
    const queries = store.getState()[apiSlice.reducerPath].queries;
    for (const key of Object.keys(queries)) {
        if (queries[key]?.endpointName === "getRawClientAppUserSettings") {
            store.dispatch(apiSlice.internalActions.removeQueryResult({ queryCacheKey: key as QueryCacheKey }));
        }
    }
    StaticAppSettings.setAppUserSettings({});
    StaticAppSettings.notifyAll();
}

/**
 * Loads the merged settings again (server rows only; the local and session stores are not touched, unlike clearBrowserSettingsAsync).
 * Called after a company default is saved, so the caller sees the new default at once. No cache entry yet (nobody loaded it): nothing to do.
 */
export async function reloadAppSettingsAsync(): Promise<void> {
    const queries = store.getState()[apiSlice.reducerPath].queries;
    const loaded = Object.values(queries).some(q => q?.endpointName === "getRawClientAppUserSettings");
    if (!loaded) return;
    await store.dispatch(appSettingsApi.endpoints.getRawClientAppUserSettings.initiate(undefined, { forceRefetch: true })).unwrap();
}

export function useGetRawAppUserSettings(): QueryState<ClientAppUserSettings> {
    return appSettingsApi.useGetRawClientAppUserSettingsQuery() as QueryState<ClientAppUserSettings>;

}
export function useGetObjAppSettings(path: string, defaultValue?: any): QueryState<any> {
    return appSettingsApi.useGetRawClientAppUserSettingsQuery(undefined, {
        selectFromResult: (result) => {
            //console.log(`useGetBoolAppSettings selectFromResult result`, result);
            if (result.data) {
                //console.log(`useGetBoolAppSettings selectFromResult (result.data) `, iGetValue(result.data.Settings, path, false, true) as boolean);
                return { ...result, data: result.data.Settings[path] ?? defaultValue };
            }
            else {
                //console.log(`useGetBoolAppSettings selectFromResult empty data  result`, result);
                return result;
            }
        }
    }) as QueryState<any>;
}
export function useGetStringAppSettings(path: string, defaultValue?: string): QueryState<string> {
    return appSettingsApi.useGetRawClientAppUserSettingsQuery(undefined, {
        selectFromResult: (result) => {
            //console.log(`useGetBoolAppSettings selectFromResult result`, result);
            if (result.data) {
                //console.log(`useGetBoolAppSettings selectFromResult (result.data) `, iGetValue(result.data.Settings, path, false, true) as boolean);
                return { ...result, data: result.data.Settings[path] ?? defaultValue };
            }
            else {
                //console.log(`useGetBoolAppSettings selectFromResult empty data  result`, result);
                return result;
            }
        }
    }) as QueryState<string>;
}
export function useGetBoolAppSettings(path: string, defaultValue?: boolean): QueryState<boolean> {
    return appSettingsApi.useGetRawClientAppUserSettingsQuery(undefined, {
        selectFromResult: (result) => {
            //console.log(`useGetBoolAppSettings selectFromResult result`, result);
            if (result.data) {
                //console.log(`useGetBoolAppSettings selectFromResult (result.data) `, iGetValue(result.data.Settings, path, false, true) as boolean);
                return { ...result, data: result.data.Settings[path] ?? defaultValue };
            }
            else {
                //console.log(`useGetBoolAppSettings selectFromResult empty data  result`, result);
                return result;
            }
        }
    }) as QueryState<boolean>;
}
export function useGetNumberAppSettings(path: string, defaultValue?: number): QueryState<number> {
    return appSettingsApi.useGetRawClientAppUserSettingsQuery(undefined, {
        selectFromResult: (result) => {
            //console.log(`useGetBoolAppSettings selectFromResult result`, result);
            if (result.data) {
                //console.log(`useGetBoolAppSettings selectFromResult (result.data) `, iGetValue(result.data.Settings, path, false, true) as boolean);
                return { ...result, data: result.data.Settings[path] ?? defaultValue };
            }
            else {
                //console.log(`useGetBoolAppSettings selectFromResult empty data  result`, result);
                return result;
            }
        }
    }) as QueryState<number>;
}

