#import "GameSource.h"
#import "BundledGame.h"

int main(int argc,const char **argv) {
 @autoreleasepool {
    NSCAssert(argc==5,@"Usage: SourceTests <built-in> <update> <test folder> <plist>");
    NSFileManager *fm = NSFileManager.defaultManager;
    NSURL *temp = [NSURL fileURLWithPath:[NSString stringWithUTF8String:argv[3]] isDirectory:YES];
    NSURL *sample = [NSURL fileURLWithPath:[NSString stringWithUTF8String:argv[2]]];
    NSDictionary *info = [NSDictionary dictionaryWithContentsOfURL:[NSURL fileURLWithPath:@(argv[4])] error:nil];
    NSCAssert(usePreparedGame(sample,info,temp),@"Bundled artwork corresponds to the publication");
    NSCAssert([fm fileExistsAtPath:[temp URLByAppendingPathComponent:@"prepared.plist"].path],@"Missing first verification");
    NSCAssert(usePreparedGame(sample,info,temp),@"Second launch should use the prepared game");
    NSMutableDictionary *other = [info mutableCopy];
    other[@"ArcaneGameDigest"]=@"different";
    NSCAssert(!usePreparedGame(sample,other,temp),@"Same length, different release");
    GameSource *s = [GameSource new];
    s.builtin = [NSURL fileURLWithPath:[NSString stringWithUTF8String:argv[1]]];
    s.published = [temp URLByAppendingPathComponent:@"candidate.html"];
    NSCAssert(completeBuild(s.builtin) && completeBuild(sample),@"Invalid HTML");
    NSCAssert(![fm fileExistsAtPath:s.published.path],@"Test needs a fresh folder");
    NSCAssert([s.bestVersion isEqual:s.builtin],@"Missing project file should use built-in game");
    s.playing = stamp(s.bestVersion);
    NSCAssert(![s readyToCheckTitle:NO],@"Missing source");
    NSString *fragment=@"<html><title>Arcane Open</title><body>In-progress game publication...              ";
    [fragment writeToURL:s.published atomically:YES encoding:NSUTF8StringEncoding error:nil];
    NSCAssert(![s readyToCheckTitle:NO]&&![s readyToCheckTitle:NO]&&![s readyToCheckTitle:YES],@"In-progress write");
    NSCAssert([s.bestVersion isEqual:s.builtin],@"Broken live version should fall back");
    NSString *valid=[fragment stringByAppendingString:@"</body></html>"];
    [valid writeToURL:s.published atomically:YES encoding:NSUTF8StringEncoding error:nil];
    NSCAssert(![s readyToCheckTitle:NO]&&[s readyToCheckTitle:NO],@"Stable replacement");
    NSCAssert([s.bestVersion isEqual:s.published],@"Published version is preferred");
    NSMutableDictionary *mini=[info mutableCopy];
    mini[@"ArcaneGameSize"]=stamp(s.published).lastObject;
    NSURL *keyURL=[temp URLByAppendingPathComponent:@"prepared.plist"];
    NSDictionary *key=@{@"publication":stamp(s.published),@"release":info[@"ArcaneGameDigest"]};
    NSData *saved=[NSPropertyListSerialization dataWithPropertyList:key format:NSPropertyListBinaryFormat_v1_0 options:0 error:nil];
    NSCAssert([saved writeToURL:keyURL atomically:YES] && usePreparedGame(s.published,mini,temp),@"Warm record");
    NSArray *first=s.pending;
    NSCAssert(![s readyToApply:first atTitle:NO],@"Cannot interrupt play");
    NSCAssert([s readyToApply:first atTitle:YES],@"Should update on title");
    [valid writeToURL:s.published atomically:YES encoding:NSUTF8StringEncoding error:nil];
    NSCAssert(!usePreparedGame(s.published,mini,temp),@"An equal-sized replacement must invalidate the warm record");
    NSCAssert(![s readyToApply:first atTitle:YES],@"Interleaved replacement");
    NSCAssert([s readyToCheckTitle:YES],@"Manual update");
    s.playing=stamp(s.published);
    NSCAssert(![s readyToCheckTitle:NO],@"Never reload when unchanged");
    s.failed=s.playing;
    s.playing=stamp(s.builtin);
    NSCAssert(![s readyToCheckTitle:NO]&&[s.bestVersion isEqual:s.builtin],@"Do not retry a failed build in a loop");
    NSCAssert([s readyToCheckTitle:YES] && [s.bestVersion isEqual:s.published],@"Manual retry");
    [fm removeItemAtURL:s.published error:nil];
    s.published=sample;
    NSCAssert([s.bestVersion isEqual:sample],@"Latest real build");
    puts("Verified both real game files, missing and partial builds, safe reload, mid-load replacement, idle checks and recovery.");
 }
 return 0;
}
