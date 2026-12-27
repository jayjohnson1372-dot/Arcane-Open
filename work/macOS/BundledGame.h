#import "GameSource.h"
#import <Foundation/Foundation.h>
#import <CommonCrypto/CommonDigest.h>

// Compare the complete local publication on the background loading queue.
// A matching local edition can use the pre-split art inside the signed app.
// An edited file, even one of the same length, still goes through the updater.
static BOOL matchesBundle(NSURL *url, NSDictionary *info) {
    NSNumber *length = info[@"ArcaneGameSize"];
    NSString *expected = info[@"ArcaneGameDigest"];
    if (!url || !length || !expected || length.unsignedLongLongValue>UINT32_MAX) return NO;
    NSNumber *size = nil;
    if (![url getResourceValue:&size forKey:NSURLFileSizeKey error:nil] || ![size isEqual:length]) return NO;
    NSData *file = [NSData dataWithContentsOfURL:url options:NSDataReadingMappedIfSafe error:nil];
    if (!file || file.length!=length.unsignedLongLongValue) return NO;
    unsigned char bytes[CC_SHA256_DIGEST_LENGTH];
    CC_SHA256(file.bytes,(CC_LONG)file.length,bytes);
    NSData *digest = [NSData dataWithBytes:bytes length:sizeof(bytes)];
    return [[digest base64EncodedStringWithOptions:0] isEqualToString:expected];
}

// Keep the same invalidation rules as the HTML update checker. Only a
// successful match is cached. Replacing the publication or changing either
// build invalidates this record. No save data is read or written here.
static BOOL usePreparedGame(NSURL *url, NSDictionary *info, NSURL *folder) {
    NSArray *version = stamp(url);
    NSString *expected = info[@"ArcaneGameDigest"];
    if (!version || !expected || ![version.lastObject isEqual:info[@"ArcaneGameSize"]]) return NO;
    NSURL *record = [folder URLByAppendingPathComponent:@"prepared.plist"];
    NSDictionary *key = @{@"publication":version,@"release":expected};
    NSDictionary *prior = [NSDictionary dictionaryWithContentsOfURL:record error:nil];
    if ([key isEqual:prior]) return YES;
    if (!matchesBundle(url,info) || ![stamp(url) isEqual:version]) return NO;
    if ([NSFileManager.defaultManager createDirectoryAtURL:folder withIntermediateDirectories:YES
             attributes:@{NSFilePosixPermissions:@0700} error:nil]) {
        NSData *data = [NSPropertyListSerialization dataWithPropertyList:key
                        format:NSPropertyListBinaryFormat_v1_0 options:0 error:nil];
        [data writeToURL:record options:NSDataWritingAtomic error:nil];
    }
    return YES;
}
