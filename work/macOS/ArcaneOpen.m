#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#import <GameController/GameController.h>
#import "GamePackage.h"
#import "BundledGame.h"

@interface GameApp : NSObject <NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandler, WKScriptMessageHandlerWithReply>
@property(nonatomic,strong) NSWindow *window;
@property(nonatomic,strong) WKWebView *game;
@property(nonatomic,strong) GameSource *source;
@property(nonatomic,strong) NSURL *loadedURL;
@property(nonatomic,strong) NSURL *pageURL;
@property(nonatomic,strong) WKNavigation *navigation;
@property(nonatomic) NSUInteger generation;
@property(nonatomic) BOOL loading;
@property(nonatomic) BOOL checking;
@property(nonatomic,strong) NSTimer *padTimer;
@property(nonatomic,copy) NSArray *lastPad;
@property(nonatomic) BOOL padPending;
@property(nonatomic) BOOL triedRecovery;
@end

@implementation GameApp
- (void)menu {
    NSMenu *bar = [NSMenu new];
    NSMenuItem *root = [bar addItemWithTitle:@"Arcane Open" action:nil keyEquivalent:@""];
    NSMenu *app = [[NSMenu alloc] initWithTitle:@"Arcane Open"];
    root.submenu = app;
    [app addItemWithTitle:@"About Arcane Open" action:@selector(orderFrontStandardAboutPanel:) keyEquivalent:@""];
    [app addItemWithTitle:@"Check for Game Updates…" action:@selector(checkNow:) keyEquivalent:@"u"].target = self;
    [app addItem:NSMenuItem.separatorItem];
    [app addItemWithTitle:@"Hide Arcane Open" action:@selector(hide:) keyEquivalent:@"h"];
    [app addItemWithTitle:@"Hide Others" action:@selector(hideOtherApplications:) keyEquivalent:@"h"].keyEquivalentModifierMask = NSEventModifierFlagOption|NSEventModifierFlagCommand;
    [app addItemWithTitle:@"Show All" action:@selector(unhideAllApplications:) keyEquivalent:@""];
    [app addItem:NSMenuItem.separatorItem];
    [app addItemWithTitle:@"Quit Arcane Open" action:@selector(terminate:) keyEquivalent:@"q"];

    NSMenu *win = [[NSMenu alloc] initWithTitle:@"Window"];
    [bar addItemWithTitle:@"Window" action:nil keyEquivalent:@""].submenu = win;
    [win addItemWithTitle:@"Close" action:@selector(performClose:) keyEquivalent:@"w"];
    [win addItemWithTitle:@"Minimize" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
    [win addItemWithTitle:@"Zoom" action:@selector(performZoom:) keyEquivalent:@""];
    [win addItem:NSMenuItem.separatorItem];
    [win addItemWithTitle:@"Enter Full Screen" action:@selector(toggleFullScreen:) keyEquivalent:@"f"].keyEquivalentModifierMask = NSEventModifierFlagControl|NSEventModifierFlagCommand;
    NSApp.windowsMenu = win;
    NSApp.mainMenu = bar;
}
- (void)applicationDidFinishLaunching:(NSNotification *)note {
    [self menu];
    NSBundle *bundle = NSBundle.mainBundle;
    self.source = [GameSource new];
    NSString *relative = [bundle objectForInfoDictionaryKey:@"ArcanePublishPath"];
    self.source.published = [NSURL fileURLWithPath:[NSHomeDirectory() stringByAppendingPathComponent:relative]];
    self.source.builtin = [bundle URLForResource:@"Arcane Open" withExtension:@"html" subdirectory:@"Game"];
    NSRect visible = NSScreen.mainScreen.visibleFrame;
    NSRect frame = NSMakeRect(0,0,MIN(1470,visible.size.width*.91),MIN(951,visible.size.height*.87));
    self.window = [[NSWindow alloc] initWithContentRect:frame styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskMiniaturizable|NSWindowStyleMaskResizable backing:NSBackingStoreBuffered defer:NO];
    self.window.title = @"Arcane Open";
    self.window.releasedWhenClosed = NO;
    self.window.contentMinSize = NSMakeSize(800,510);
    self.window.tabbingMode = NSWindowTabbingModeDisallowed;
    self.window.collectionBehavior = NSWindowCollectionBehaviorFullScreenPrimary;
    self.window.appearance = [NSAppearance appearanceNamed:NSAppearanceNameDarkAqua];
    self.window.backgroundColor = [NSColor colorWithSRGBRed:.063 green:.086 blue:.173 alpha:1];
    [self.window center];
    [self.window setFrameAutosaveName:@"ArcaneOpenGame"];
    WKWebViewConfiguration *config = [WKWebViewConfiguration new];
    [config.userContentController addScriptMessageHandler:self name:@"arcanePad"];
    [config.userContentController addScriptMessageHandler:self name:@"arcaneWindow"];
    [config.userContentController addScriptMessageHandler:self name:@"arcaneCourses"];
    [config.userContentController addScriptMessageHandlerWithReply:self contentWorld:WKContentWorld.pageWorld name:@"arcaneArtwork"];
    config.websiteDataStore = WKWebsiteDataStore.defaultDataStore;
    config.defaultWebpagePreferences.allowsContentJavaScript = YES;
    config.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
    self.game = [[WKWebView alloc] initWithFrame:frame configuration:config];
    self.game.navigationDelegate = self;
    self.game.underPageBackgroundColor = self.window.backgroundColor;
    self.game.allowsBackForwardNavigationGestures = NO;
    self.window.contentView = self.game;
    [self.window makeKeyAndOrderFront:nil];
    [self.window makeFirstResponder:self.game];
    [NSApp activateIgnoringOtherApps:YES];
    [self loadGame:self.source.bestVersion];
    NSTimer *poll = [NSTimer scheduledTimerWithTimeInterval:5 repeats:YES block:^(NSTimer *t){ [self check:NO]; }];
    poll.tolerance = 1;
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)sender { return YES; }

- (void)message:(NSString *)title detail:(NSString *)detail {
    NSAlert *a = [NSAlert new];
    a.messageText = title;
    a.informativeText = detail;
    [a addButtonWithTitle:@"OK"];
    [a beginSheetModalForWindow:self.window completionHandler:nil];
}
// Exchange course JSON only through an explicit system picker. The renderer
// cannot send paths. File content is always an argument to a fixed function.
- (void)courseReply:(NSString *)action contents:(NSString *)text error:(NSString *)error {
    [self.game callAsyncJavaScript:@"window.arcaneCourseResult?.(action, text, error)"
        arguments:@{@"action":action,@"text":text ?: @"",@"error":error ?: @""}
        inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:nil];
}
- (void)courseFile:(NSDictionary *)request {
    if (self.window.attachedSheet) return;
    NSString *action = request[@"action"];
    if (![action isKindOfClass:NSString.class]) return;
    if ([action isEqual:@"save"]) {
        NSString *text = request[@"data"];
        if (![text isKindOfClass:NSString.class] || text.length > 900000) return;
        NSData *data = [text dataUsingEncoding:NSUTF8StringEncoding];
        if (data.length > 900000) return;
        id course = [NSJSONSerialization JSONObjectWithData:data options:0 error:NULL];
        if (![course isKindOfClass:NSDictionary.class] || ![course[@"format"] isEqual:@"Arcane Links"]) return;
        NSSavePanel *panel = [NSSavePanel savePanel];
        panel.allowedFileTypes = @[@"json"];
        panel.nameFieldStringValue = @"Arcane Links.json";
        panel.title = @"Export course";
        [panel beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse result){
            if (result != NSModalResponseOK) return;
            BOOL ok = [data writeToURL:panel.URL options:NSDataWritingAtomic error:NULL];
            [self courseReply:action contents:nil error:ok ? nil : @"Unable to save this course file."];
        }];
    } else if ([action isEqual:@"open"] || [action isEqual:@"append"]) {
        NSOpenPanel *panel = [NSOpenPanel openPanel];
        panel.allowedFileTypes = @[@"json"];
        panel.canChooseDirectories = NO;
        panel.allowsMultipleSelection = NO;
        panel.title = [action isEqual:@"append"] ? @"Append holes" : @"Open course";
        [panel beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse result){
            if (result != NSModalResponseOK) return;
            NSDictionary *meta = [panel.URL resourceValuesForKeys:@[NSURLIsRegularFileKey, NSURLFileSizeKey] error:NULL];
            NSString *text = nil;
            if ([meta[NSURLIsRegularFileKey] boolValue] && [meta[NSURLFileSizeKey] unsignedLongLongValue]<=900000) {
                NSData *data = [NSData dataWithContentsOfURL:panel.URL options:NSDataReadingMappedIfSafe error:NULL];
                if (data.length && data.length<=900000)
                    text = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
            }
            [self courseReply:action contents:text error:text ? nil : @"Choose a course JSON file under 900 KB."];
        }];
    }
}
// Local WebViews may not expose the browser gamepad API. Only forward an
// enabled, foreground controller and keep at most one WebKit call in flight.
- (void)userContentController:(WKUserContentController *)sender didReceiveScriptMessage:(WKScriptMessage *)msg {
    if ([msg.name isEqualToString:@"arcaneCourses"] && msg.frameInfo.isMainFrame &&
        [msg.body isKindOfClass:NSDictionary.class] && self.game.URL.isFileURL) {
        [self courseFile:msg.body]; return;
    }
    if ([msg.name isEqualToString:@"arcaneWindow"] && msg.frameInfo.isMainFrame &&
        [msg.body isEqual:@"fullscreen"]) {
        [self.window toggleFullScreen:nil];
        return;
    }
    if (![msg.name isEqualToString:@"arcanePad"] || !msg.frameInfo.isMainFrame ||
        ![msg.body isKindOfClass:NSNumber.class]) return;
    [self.padTimer invalidate];
    self.padTimer = nil;
    self.lastPad = nil;
    if ([msg.body boolValue]) {
        self.padTimer = [NSTimer scheduledTimerWithTimeInterval:1.0/60 target:self selector:@selector(readPad:) userInfo:nil repeats:YES];
    }
}
- (void)readPad:(NSTimer *)timer {
    if (self.padPending || self.loading) return;
    GCExtendedGamepad *pad = nil;
    if (NSApp.isActive && self.window.isKeyWindow) {
        for (GCController *controller in GCController.controllers) {
            pad = controller.extendedGamepad;
            if (pad) break;
        }
    }
    NSArray *state = nil;
    if (pad) {
        GCControllerDirectionPad *d = pad.dpad;
        state = @[@[@(pad.leftThumbstick.xAxis.value), @(-pad.leftThumbstick.yAxis.value),
                    @(pad.rightThumbstick.xAxis.value), @(-pad.rightThumbstick.yAxis.value)],
                  @[@(pad.buttonA.isPressed), @(pad.buttonB.isPressed), @(pad.buttonX.isPressed), @(pad.buttonY.isPressed),
                    @(pad.leftShoulder.isPressed), @(pad.rightShoulder.isPressed),
                    @(pad.leftTrigger.isPressed), @(pad.rightTrigger.isPressed),
                    @(pad.buttonOptions.isPressed), @(pad.buttonMenu.isPressed),
                    @(pad.leftThumbstickButton.isPressed), @(pad.rightThumbstickButton.isPressed),
                    @(d.up.isPressed), @(d.down.isPressed), @(d.left.isPressed), @(d.right.isPressed)]];
    }
    if (self.lastPad == state || [self.lastPad isEqual:state]) return;
    self.lastPad = state;
    NSData *data = [NSJSONSerialization dataWithJSONObject:state ?: @[] options:0 error:NULL];
    NSString *json = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
    NSString *script = [NSString stringWithFormat:@"window.arcanePadState?.(...%@)",json];
    self.padPending = YES;
    [self.game evaluateJavaScript:script completionHandler:^(id value, NSError *error) {
        self.padPending = NO;
        if (error) self.lastPad = nil;
    }];
}
// Accept only a numeric artwork ID from the local main frame. Only the
// signed app's own Game folder is used, never a renderer-supplied path.
- (void)userContentController:(WKUserContentController *)controller
      didReceiveScriptMessage:(WKScriptMessage *)message
                 replyHandler:(void (^)(id, NSString *))reply {
    NSNumber *number = message.body;
    if (![message.name isEqual:@"arcaneArtwork"] || !message.frameInfo.isMainFrame ||
        !message.frameInfo.request.URL.isFileURL || ![number isKindOfClass:NSNumber.class] ||
        number.integerValue<0 || number.integerValue>9999 || number.doubleValue!=number.integerValue) {
        reply(nil,@"Invalid artwork request"); return;
    }
    NSString *name = [NSString stringWithFormat:@"art-%ld",(long)number.integerValue];
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0), ^{
        NSString *dataURL = nil;
        for (NSString *kind in @[@"webp",@"png"]) {
            NSURL *asset = [NSBundle.mainBundle URLForResource:name withExtension:kind subdirectory:@"Game"];
            if (!asset) continue;
            NSData *bytes = [NSData dataWithContentsOfURL:asset options:NSDataReadingMappedIfSafe error:nil];
            if (!bytes.length) continue;
            dataURL = [NSString stringWithFormat:@"data:image/%@;base64,%@",kind,[bytes base64EncodedStringWithOptions:0]];
            break;
        }
        dispatch_async(dispatch_get_main_queue(), ^{ reply(dataURL,dataURL ? nil : @"Missing bundled artwork"); });
    });
}
- (void)loadGame:(NSURL *)url {
    [self.padTimer invalidate];
    self.padTimer = nil;
    self.lastPad = nil;
    self.loadedURL = url;
    self.source.playing = stamp(url);
    self.source.pending = nil;
    self.window.subtitle = @"Opening Arcane Open…";
    self.loading = YES;
    NSUInteger generation = ++self.generation;
    NSURL *cache = [NSFileManager.defaultManager URLsForDirectory:NSCachesDirectory inDomains:NSUserDomainMask].firstObject;
    NSURL *folder = [cache URLByAppendingPathComponent:@"com.jayjohnson.arcaneopen/Game" isDirectory:YES];
    BOOL refresh = self.triedRecovery;
    NSURL *bundled = self.source.builtin;
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0), ^{
        BOOL packed = [url isEqual:bundled] || (!refresh && bundled &&
            usePreparedGame(url, NSBundle.mainBundle.infoDictionary, folder));
        NSURL *page = packed ? bundled : smallGamePage(url,folder,refresh);
        NSURL *readRoot = page ? page.URLByDeletingLastPathComponent : url;
        dispatch_async(dispatch_get_main_queue(), ^{
            if (generation != self.generation) return;
            // Older builds and a read-only cache still work as standalone pages.
            self.pageURL = page ?: url;
            self.window.subtitle = @"Loading artwork…";
            self.navigation = [self.game loadFileURL:self.pageURL allowingReadAccessToURL:readRoot];
        });
    });
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 45*NSEC_PER_SEC), dispatch_get_main_queue(), ^{
        if (generation!=self.generation || !self.loading) return;
        [self.game stopLoading];
        [self loadError:self.navigation error:[NSError errorWithDomain:NSURLErrorDomain code:NSURLErrorTimedOut userInfo:nil]];
    });
}
- (void)checkNow:(id)sender { [self check:YES]; }
- (void)check:(BOOL)manual {
    if (self.loading || self.checking || self.window.attachedSheet) return;
    if (![self.source readyToCheckTitle:manual]) {
        if (!self.source.pending) self.window.subtitle = [self.loadedURL isEqual:self.source.builtin] ? @"Built-in edition" : @"";
        if (manual) {
            if ([self.loadedURL isEqual:self.source.builtin] || self.source.pending)
                [self message:@"Using the last available game" detail:[@"A complete update could not be read at " stringByAppendingString:self.source.published.path]];
            else [self message:@"Your game is up to date" detail:@"This app follows the local Arcane Open game. Updates load automatically at the title screen or on the next launch."];
        }
        return;
    }
    self.checking = YES;
    NSArray *expected = self.source.pending;
    [self.game evaluateJavaScript:@"window.arcaneUpdateReady === true" completionHandler:^(id value, NSError *error) {
        self.checking = NO;
        if ([self.source readyToApply:expected atTitle:!error && [value boolValue]]) {
            [self loadGame:self.source.published];
        } else {
            self.window.subtitle = @"Update ready at the title screen";
            if (manual) [self message:@"Update ready" detail:@"Keep playing. The new game will load when you return to the title screen or reopen the app."];
        }
    }];
}
- (void)webView:(WKWebView *)webView decidePolicyForNavigationAction:(WKNavigationAction *)action decisionHandler:(void (^)(WKNavigationActionPolicy))decide {
    NSURL *requested = action.request.URL;
    BOOL local = requested.isFileURL && [requested.path.stringByStandardizingPath isEqual:self.pageURL.path.stringByStandardizingPath];
    if (local && action.navigationType==WKNavigationTypeReload) {
        // Retry also rebuilds the artwork cache if an image was damaged.
        decide(WKNavigationActionPolicyCancel);
        self.triedRecovery = YES;
        [self loadGame:self.source.bestVersion];
        return;
    }
    decide(local ? WKNavigationActionPolicyAllow : WKNavigationActionPolicyCancel);
}
- (void)webView:(WKWebView *)view didFinishNavigation:(WKNavigation *)nav {
    if (nav != self.navigation) return;
    self.loading = NO;
    self.window.subtitle = [self.loadedURL isEqual:self.source.builtin] ? @"Built-in edition" : @"";
    [self.window makeFirstResponder:view];
}
- (void)loadError:(WKNavigation *)nav error:(NSError *)err {
    if (nav != self.navigation || err.code == NSURLErrorCancelled) return;
    self.loading = NO;
    self.generation++;
    if ([self.loadedURL isEqual:self.source.published]) {
        self.source.failed = self.source.playing;
        [self loadGame:self.source.builtin];
    } else {
        self.window.subtitle = @"";
        [self message:@"Could not open Arcane Open" detail:err.localizedDescription];
    }
}
- (void)webView:(WKWebView *)view didFailNavigation:(WKNavigation *)nav withError:(NSError *)err { [self loadError:nav error:err]; }
- (void)webView:(WKWebView *)view didFailProvisionalNavigation:(WKNavigation *)nav withError:(NSError *)err { [self loadError:nav error:err]; }
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)view {
    if (!self.triedRecovery) {
        self.triedRecovery = YES;
        [self loadGame:self.source.bestVersion];
    } else [self message:@"The game window stopped responding" detail:@"Reopen Arcane Open to continue from your last saved turn."];
}
@end

int main(int argc, const char **argv) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
        GameApp * __attribute__((objc_precise_lifetime)) delegate = [GameApp new];
        NSApp.delegate = delegate;
        [NSApp run];
        (void)delegate;
    }
    return 0;
}
